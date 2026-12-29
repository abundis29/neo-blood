# Neo-Blood (`neo-blood`)

[![Neo-Blood CI](https://github.com/abundis29/neo-blood/actions/workflows/main.yml/badge.svg)](https://github.com/abundis29/neo-blood/actions/workflows/main.yml)

**Neo** is a small programming language and compiler, written entirely in **Blood** (`.blood`), that compiles Neo source (`.neo`) directly to WebAssembly (`.wasm`). It is a young, experimental project: a real compiler pipeline (lexer, Pratt parser, AST, WASM codegen) that you can read end to end, break, and fix.

## Documentation
The complete documentation, including language design, internal architecture, and tutorials, is available at: [https://abundis29.github.io/neo-blood/](https://abundis29.github.io/neo-blood/)

## Features
Verified by the test suite and CI:

- Functions, recursion, conditionals, and loops
- Arrays (including index assignment) and structs
- Boolean logic with short-circuit evaluation
- Semantic checks: duplicate functions/parameters/locals, undefined variables and functions, wrong argument counts
- Error messages with line/column numbers
- A native CLI (`./build/neo`) written in C for builds, tests, and serving the playground
- A browser playground (`dist/`) that compiles and executes Neo locally in the tab
- VS Code syntax highlighting and snippets in `editors/vscode-neo/`

## Quickstart

### Prerequisites

- [Blood compiler](https://github.com/anomalyco/blood) (`blood`) on your `PATH`
- A C compiler (`cc`) for the native CLI
- Node.js 18+ (optional: for running compiled WASM programs via `node tools/run.mjs`)

### Build the compiler and CLI

```bash
git clone https://github.com/abundis29/neo-blood.git
cd neo-blood
mkdir -p build

# 1. Compile the compiler (Blood -> WASM)
blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm

# 2. Build the native C CLI
cc tools/neo_cli.c -o build/neo
```

### Run a program

Neo provides two ways to run programs:

1. **Native CLI** (recommended):
   ```bash
   ./build/neo run examples/counter.neo
   # Execution result: 1265
   ```

2. **Node.js** (requires `tools/run.mjs`):
   ```bash
   node tools/run.mjs examples/fib.neo
   # Execution result: 55
   ```

To compile a program without running it (outputs WASM):
```bash
./build/neo compile examples/arith.neo out.wasm
```

### Run the tests

```bash
./build/neo test   # native test runner: examples + error cases
npm test           # smoke test + example/error tests via Node
blood test         # Blood unit tests
```

## Benchmarks

There is a `fib(32)` comparison against JavaScript in the playground and in `./build/neo bench`. Treat the numbers as a rough, single-machine illustration, not a rigorous benchmark: they come from one recursive workload, on one machine, without warmup control, repeated trials, or statistical reporting. If you run them, please report your machine, Node/Blood versions, and methodology alongside any numbers.

## Keywords & SEO
Neo, Blood, WebAssembly, WASM, Compiler, Programming Language, Static Analysis, Pratt Parser, AST, Click Counter, Experimental Compiler, Lightweight CLI, Static Bundle, Browser Playground, Low-level Programming, Wasm Compiler, Custom Programming Language, WebAssembly Compilation.

## Collaboration

We welcome contributions! To collaborate:

1. Fork the repository.
2. Make your changes on a new branch.
3. Run the test suite (`./build/neo test` and `blood test`) to ensure everything is working correctly.
4. Open a Pull Request against the `main` branch.

Please ensure that any new features are accompanied by appropriate tests. For larger changes, it is recommended to open an issue first to discuss the proposed approach.

## License

MIT
