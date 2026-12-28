// Run a Neo Script-compiled WASM module: node tools/run.mjs out.wasm [export] [args...]
import { readFileSync } from "node:fs";

const [file, entry = "main", ...args] = process.argv.slice(2);
if (!file) {
  console.error("usage: node tools/run.mjs <module.wasm> [export] [i32 args...]");
  process.exit(1);
}
const mod = new WebAssembly.Module(readFileSync(file));
const inst = new WebAssembly.Instance(mod);
const fn = inst.exports[entry];
if (typeof fn !== "function") {
  console.error(`export '${entry}' not found in ${file}`);
  process.exit(1);
}
console.log(fn(...args.map((a) => Number(a))));
