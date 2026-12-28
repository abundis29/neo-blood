# Neo Native Web Server

To run Neo scripts and serve the IDE playground **without any Node.js or Python dependencies**, Neo-Blood provides a complete native toolchain.

## 1. Build the Standalone Native Compiler
```bash
blood build neo.main -o build/neo
```

## 2. Compile Neo Scripts to WebAssembly
```bash
./build/neo examples/server.neo build/server.wasm
```

## 3. Native WASM Runtime Execution
You can execute the compiled WebAssembly binary using any lightweight native WASM runtime (such as `wasmtime`, `wasmer`, or `wavm`) with **zero Node.js or Python requirements**:

```bash
# Using Wasmtime (https://wasmtime.dev/)
wasmtime build/server.wasm
```
