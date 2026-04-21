import { ExportType, exportFileHelper } from "@common/constant";
import { Response } from "express";
import xlsx, { WritingOptions } from "xlsx";

export class ExportUtil {
    private static getDocxDependencies(): {
        PizZip: any;
        Docxtemplater: any;
    } {
        try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const PizZipModule = require("pizzip");
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const DocxtemplaterModule = require("docxtemplater");

            return {
                PizZip: PizZipModule.default ?? PizZipModule,
                Docxtemplater:
                    DocxtemplaterModule.default ?? DocxtemplaterModule,
            };
        } catch {
            throw new Error(
                "DOCX export requires optional packages: docxtemplater and pizzip.",
            );
        }
    }

    static exportFileResponse(
        buffer: Buffer,
        filename: string,
        exportType: ExportType,
        res: Response,
    ) {
        exportFileHelper(buffer, filename, exportType, res);
    }

    static getDocxExportBuffer(data: Record<string, unknown>, buffer: Buffer) {
        const { PizZip, Docxtemplater } = this.getDocxDependencies();
        const zip = new PizZip(buffer);
        const doc = new Docxtemplater(zip, {
            nullGetter: () => "",
        });
        doc.render(data);
        return doc
            .getZip()
            .generate({ type: "nodebuffer", compression: "DEFLATE" });
    }

    static async exportExcelMultipleSheet(
        sheetsData: Array<{ data: any[]; sheetName: string }>,
    ): Promise<Buffer> {
        const workbook = xlsx.utils.book_new();

        sheetsData.forEach((sheetData) => {
            const { sheetName, data } = sheetData;
            const safeName = sheetName.substring(0, 31);
            const worksheet = xlsx.utils.json_to_sheet(data);
            xlsx.utils.book_append_sheet(workbook, worksheet, safeName);
        });

        const options: WritingOptions = {
            bookType: "xlsx",
            type: "buffer",
            compression: true,
        };

        return xlsx.write(workbook, options) as Buffer;
    }
}
