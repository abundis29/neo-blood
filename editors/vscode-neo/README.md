# Neo Language Support for VS Code

Syntax highlighting, bracket matching, comments, folding and snippets for the Neo programming language (`.neo` files), written in Blood and compiled to WebAssembly.

## Features

- TextMate grammar: keywords (`fn`, `let`, `return`, `if`, `else`, `while`, `for`, `struct`, `match`), types (`i32`, `bool`, ...), numbers, strings with escapes, `//` comments, function definitions and calls, builtins (`print`), operators.
- Language configuration: `//` line comments, auto-closing brackets and quotes, indentation and region folding.
- Snippets: `main`, `fn`, `fnt`, `if`, `ife`, `while`, `let`, `struct`, `match`, `print`.

## Install (local)

Option A, copy into your extensions folder and reload VS Code:

```sh
cp -R editors/vscode-neo ~/.vscode/extensions/vscode-neo-0.1.0
```

Then run **Developer: Reload Window** from the Command Palette and open any `.neo` file, for example `examples/counter.neo`.

Option B, package a `.vsix` and install it:

```sh
cd editors/vscode-neo
npx @vscode/vsce package
code --install-extension vscode-neo-0.1.0.vsix
```

Option C, develop it live: open this folder in VS Code and press `F5` to launch an Extension Development Host.

## Notes

- `match` and `#` comments are highlighted as syntax preview; the current compiler does not support them yet.
- No language server yet: highlighting and snippets only.
