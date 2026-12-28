# Neo-Blood (`neo-blood`)

[![Neo-Blood CI](https://github.com/abundis29/neo-blood/actions/workflows/main.yml/badge.svg)](https://github.com/abundis29/neo-blood/actions/workflows/main.yml)

A blazing-fast programming language and WebAssembly compiler named **Neo**, written entirely in **Blood** (`.blood`) and compiling to WebAssembly (`.wasm`) for native execution in browsers, Node.js, and CLI runtimes.

---

## Features
- **Written in Blood**: Leverages Blood's zero-RC ownership model, pattern matching, and high-performance LLVM compilation.
- **Compiles to WebAssembly**: Emits valid, standards-compliant WASM binaries directly.
- **Zero-Dependency CLI**: Run Neo Script source files natively via Node.js or in any modern web browser.
- **Built-in Web IDE**: Interactive playground featuring side-by-side editing, WASM size metrics, and CPU benchmarking against native JavaScript (`fib(32)`).

---

## Performance Benchmarks (`fib(32)`)

Neo-Blood compiles code into optimized WebAssembly bytecode, offering near-native execution speeds for CPU-bound computations (tested on Apple Silicon / V8):

| Implementation | Time (`fib(32)`) | Result | Relative Speed |
|----------------|------------------|--------|----------------|
| **Native JavaScript (V8 JIT)** | ~7.2 ms | 2,178,309 | 1.0x (Baseline) |
| **Neo Script (Compiled WASM)** | ~8.1 ms | 2,178,309 | ~0.9x |

---

## Getting Started

### Prerequisites
- [Blood compiler](https://github.com/anomalyco/blood) (`blood`) installed on your `PATH`.
- Node.js 18+.

### Installation & Setup
```bash
git clone https://github.com/abundis29/neo-blood.git
cd neo-blood

# Build the compiler from Blood source
blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm
cp build/neo-compiler.wasm .

# Run tests
blood test
```

---

## CLI Usage

Compile a Neo script to WebAssembly:
```bash
node bin/neo.js examples/arith.neo out.wasm
```

Compile and execute a Neo script instantly:
```bash
node bin/neo.js run examples/fib.neo
```

---

## Web IDE / Playground

Start the local playground server:
```bash
node tools/server.mjs
```
Open **`http://localhost:3000`** in your browser to write Neo code, compile it instantly to WebAssembly, and run it in real time.

---

## License
MIT
