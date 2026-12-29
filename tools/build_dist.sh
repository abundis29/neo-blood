#!/bin/bash
# Build the standalone web bundle in dist/.
# Copies the compiler WASM next to dist/index.html so the folder can be
# served as-is by any static host (GitHub Pages, Vercel, nginx, ...).
# No cc, no Node, no server code needed at runtime: the browser fetches
# neo-compiler.wasm and compiles + runs Neo locally.
set -e
cd "$(dirname "$0")/.."

if [ ! -f build/neo-compiler.wasm ]; then
  echo "build/neo-compiler.wasm not found; building it with Blood..."
  mkdir -p build
  blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm
fi

mkdir -p dist dist/examples
cp build/neo-compiler.wasm dist/neo-compiler.wasm
cp examples/*.neo dist/examples/

echo "dist/ ready:"
ls -lh dist/
echo
echo "Serve it with Neo itself:"
echo "  ./build/neo serve [port]   # default 3000, e.g. ./build/neo serve 8080"
echo "then open the URL it prints (http://localhost:3000 by default)"
