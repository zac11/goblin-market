import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";
const assets = {};
async function collect(dir, prefix = "") {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const path = dir + "/" + file.name,
      relative = prefix + "/" + file.name;
    if (file.isDirectory()) await collect(path, relative);
    else {
      const ext = file.name.split(".").at(-1);
      const types = {
        html: "text/html; charset=utf-8",
        js: "text/javascript; charset=utf-8",
        css: "text/css; charset=utf-8",
        svg: "image/svg+xml",
        json: "application/json",
      };
      if (!types[ext])
        throw new Error("Unsupported embedded asset: " + relative);
      assets[relative] = {
        body: await readFile(path, "utf8"),
        type: types[ext],
      };
    }
  }
}
await collect("dist/client");
await mkdir("dist/server", { recursive: true });
await build({
  stdin: {
    contents: `import {createWorker} from './server/worker.mjs';export default createWorker(${JSON.stringify(assets)});`,
    resolveDir: process.cwd(),
    sourcefile: "worker-entry.mjs",
  },
  bundle: true,
  platform: "browser",
  format: "esm",
  target: "es2022",
  minify: true,
  outfile: "dist/server/index.js",
});
console.log(
  "Built Sites Worker with embedded React assets and Google session endpoints.",
);
