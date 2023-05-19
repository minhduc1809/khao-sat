import fs from "fs";
import path from "path";

const protoDirectory = path.join(__dirname, "../proto");

export const PROTO_PATH = fs
    .readdirSync(protoDirectory)
    .filter((file) => path.extname(file) === ".proto")
    .map((file) => {
        return path.join(protoDirectory, file);
    });
