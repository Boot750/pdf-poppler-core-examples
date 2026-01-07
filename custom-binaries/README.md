# Custom Binaries Example

Use your own Poppler binaries instead of the bundled packages. Useful for:
- Using system-installed Poppler
- Using a newer/older version
- Using custom-compiled binaries
- Supporting unsupported platforms

## Environment Variables

| Variable | Description |
|----------|-------------|
| `POPPLER_BINARY_PATH` | Direct path to folder containing Poppler executables |
| `POPPLER_BINARY_PACKAGE` | Name of custom npm package providing binaries |

## Setup

```bash
npm install
```

## Usage

### Default (bundled binaries)

```bash
npm start
```

### Using system Poppler (Linux)

```bash
# First install Poppler on your system
sudo apt-get install poppler-utils

# Then run with custom path
POPPLER_BINARY_PATH=/usr/bin npm start
```

### Using system Poppler (macOS with Homebrew)

```bash
brew install poppler
POPPLER_BINARY_PATH=/usr/local/bin npm start
# or for Apple Silicon:
POPPLER_BINARY_PATH=/opt/homebrew/bin npm start
```

### Using custom path (Windows)

```bash
# Download Poppler for Windows and extract to C:\poppler
set POPPLER_BINARY_PATH=C:\poppler\bin
npm start
```

### Using custom package

```bash
# If you have a custom npm package with binaries
POPPLER_BINARY_PACKAGE=my-poppler-binaries npm start
```

## Example Output

```
Environment Variables:
  POPPLER_BINARY_PATH: /usr/bin
  POPPLER_BINARY_PACKAGE: (not set)

Resolved Configuration:
  Platform: linux
  Binary path: /usr/bin
  Using custom binaries: true
  Detected version: unknown

Binary Check:
  ✓ pdfinfo
  ✓ pdftocairo
  ✓ pdfimages

Testing Conversion:
  ✓ PDF has 1 page(s)
  ✓ Conversion successful
```

## Creating a Custom Binary Package

If you want to create your own binary package:

```javascript
// my-poppler-binaries/index.js
const path = require('path');

module.exports = {
    getBinaryPath: function() {
        // Return path to the folder containing binaries
        return path.join(__dirname, 'bin');
    }
};
```

Then set `POPPLER_BINARY_PACKAGE=my-poppler-binaries` to use it.
