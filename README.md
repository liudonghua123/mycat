# mycat 🐱

A command-line tool to format and highlight code, behaving like a combination of `prettier` and `bat`.
Built with [Bun](https://bun.sh), [TypeScript](https://www.typescriptlang.org/), [Prettier](https://prettier.io/), and [Shiki](https://shiki.style/).

## Features

- 🎨 **Syntax Highlighting**: Powered by Shiki, supporting extensive themes and languages with VS Code accuracy.
- 🧹 **Code Formatting**: Integrated Prettier formatting for most languages.
- 🔗 **Pipe Support**: Seamlessly pipe content from stdin (e.g., `curl`).
- 📁 **File Input**: Process local files with auto-detection of language and parser.
- ⚙️ **Configurable**: Supports `.mycatrc`, `.prettierrc`, and CLI flags.
- 🚀 **Fast**: Built on the Bun runtime.

## Installation

### From NPM

```bash
npm install -g mycat
```

### From Binary Release

Download the latest binary for your platform from the [Releases](https://github.com/liudonghua123/mycat/releases) page.

## Usage

**Basic Usage:**

```bash
# Read file, format, and highlight
mycat file.js
```

**Pipe from curl:**

```bash
curl -s https://example.com/script.js | mycat
# mycat automatically infers language from content
```

**Specify Parser and Theme:**

```bash
mycat style.css --parser css --theme dracula
```

**Save to File:**

```bash
mycat input.js --output formatted.js
```

## Options

| Option | Description | Default |
|path|---|---|
| `-p, --parser <parser>` | Prettier parser to use (e.g., babel, html, css) | Inferred |
| `-t, --theme <theme>` | Shiki theme to use | `vitesse-dark` |
| `-l, --language <lang>` | Language for highlighting (forced) | Inferred |
| `-o, --output <file>` | Output to file instead of stdout | - |
| `--no-format` | Disable Prettier formatting | `false` |
| `--no-highlight` | Disable Shiki highlighting | `false` |

## Configuration

`mycat` uses `lilconfig` to load configuration from `.mycatrc`, `.mycatrc.json`, or `mycat.config.js`.

**Example `.mycatrc`:**

```json
{
  "theme": "dracula",
  "format": true,
  "highlight": true
}
```

It also respects your project's `.prettierrc` for formatting rules.

## Development

1. **Install Dependencies**: `bun install`
2. **Run Locally**: `bun run dev` (watch mode) or `bun start`
3. **Test**: `bun test`
4. **Build**: `bun run build`

## License

MIT © [Liu Donghua](https://github.com/liudonghua123)
