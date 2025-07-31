import { Logger } from "@nestjs/common";
import { diag, DiagConsoleLogger, DiagLogLevel } from "@opentelemetry/api";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";
import { config } from "dotenv";
import { getEnv } from "./configuration";

export const startTracing = () => {
    config();
    const enable = getEnv("OTEL_ENABLED", "0");
    if (enable === "1") {
        diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.WARN);

        const serviceName = getEnv("OTEL_SERVICE_NAME", "aisoft-backend");
        getEnv("OTEL_TRACES_EXPORTER", "otlp");
        const exporterOtlpEndpoint = getEnv("OTEL_EXPORTER_OTLP_ENDPOINT");
        const traceEndpoint = getEnv(
            "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
            `${exporterOtlpEndpoint}/v1/traces`,
        );
        const metricEndpoint = getEnv(
            "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
            `${exporterOtlpEndpoint}/v1/metrics`,
        );
        const ingestionKey = getEnv("OTEL_INGESTION_KEY");
        getEnv("OTEL_NODE_RESOURCE_DETECTORS", "env,host,os");
        const logger = new Logger("OTLP");

        const traceExporter = new OTLPTraceExporter({
            url: traceEndpoint,
            headers: { "signoz-ingestion-key": ingestionKey },
        });

        const metricReader = new PeriodicExportingMetricReader({
            exporter: new OTLPMetricExporter({
                url: metricEndpoint,
                headers: { "signoz-ingestion-key": ingestionKey },
            }),
            exportIntervalMillis: 10000, // every 10s
        });

        const sdk = new NodeSDK({
            resource: resourceFromAttributes({
                [ATTR_SERVICE_NAME]: serviceName,
            }),
            traceExporter,
            metricReader,
            instrumentations: [
                // new HttpInstrumentation(),
                // new ExpressInstrumentation(),
                // new MongoDBInstrumentation(),
                // new PgInstrumentation(),
                getNodeAutoInstrumentations(),
            ],
            sampler: new TraceIdRatioBasedSampler(0.25),
        });
        sdk.start();
        logger.verbose("OpenTelemetry SDK started");
    }
};
