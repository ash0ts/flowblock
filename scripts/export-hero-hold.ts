import { mkdir, writeFile } from "node:fs/promises";
import { recordedHold } from "../src/app/sample/recorded-hold";

const sample = recordedHold();
const directory = new URL("../dist/hero-hold/", import.meta.url);
await mkdir(directory, { recursive: true });
await writeFile(
  new URL("sample.json", directory),
  JSON.stringify(sample, null, 2),
);
