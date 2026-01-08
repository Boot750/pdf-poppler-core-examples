# pdf-poppler-examples

> **Note:** This repository is currently in development alongside [pdf-poppler-core](https://github.com/Boot750/pdf-poppler-core), which is in beta. After pdf-poppler-core exits its beta stage, this repository will serve as the official location for examples and additional usage documentation.

Example projects demonstrating how to use [pdf-poppler-core](https://github.com/Boot750/pdf-poppler-core) in various environments.

## Examples

| Example | Description |
|---------|-------------|
| [basic-usage](./basic-usage) | Simple PDF to image conversion |
| [aws-lambda](./aws-lambda) | Deploy PDF conversion to AWS Lambda |
| [cross-platform-dev](./cross-platform-dev) | Develop on Windows, deploy to Linux |
| [custom-binaries](./custom-binaries) | Use system-installed or custom Poppler binaries |

## Quick Start

```bash
# Clone this repo
git clone https://github.com/Boot750/pdf-poppler-examples.git
cd pdf-poppler-examples

# Try the basic example
cd basic-usage
npm install
npm start
```

## Requirements

- Node.js 16+
- For Lambda: AWS CLI configured with credentials

## Related

- [pdf-poppler-core](https://www.npmjs.com/package/pdf-poppler-core) - Core library
- [pdf-poppler-binaries-linux](https://www.npmjs.com/package/pdf-poppler-binaries-linux) - Linux binaries
- [pdf-poppler-binaries-win32](https://www.npmjs.com/package/pdf-poppler-binaries-win32) - Windows binaries

## License

ISC
