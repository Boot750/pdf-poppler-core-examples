# Cross-Platform Development Example

Demonstrates how to develop on one platform (e.g., Windows) and deploy to another (e.g., Linux).

## The Problem

When developing locally on Windows but deploying to Linux (like AWS Lambda or Docker), you need binaries for both platforms available during development and testing.

## The Solution

Install all platform binaries as dependencies:

```json
{
  "dependencies": {
    "pdf-poppler-core": "^0.0.3-beta",
    "pdf-poppler-binaries-linux": "^0.0.3-beta",
    "pdf-poppler-binaries-win32": "^0.0.3-beta",
    "pdf-poppler-binaries-darwin": "^0.0.3-beta"
  }
}
```

`pdf-poppler-core` automatically selects the correct binaries based on `process.platform` at runtime.

## Setup

```bash
npm install
```

## Test

```bash
npm start
```

This will show:
- Current platform and architecture
- Which binary package is being used
- All installed binary packages
- Verification that the binaries work

## Example Output (Windows)

```
Current Environment:
  Platform: win32
  Architecture: x64

pdf-poppler Configuration:
  Binary path: ...\pdf-poppler-binaries-win32\lib\win\poppler-24.08\bin

Installed Binary Packages:
  ✓ pdf-poppler-binaries-linux@0.0.3-beta
  ✓ pdf-poppler-binaries-win32@0.0.3-beta
  ✓ pdf-poppler-binaries-darwin@0.0.3-beta
```

## Example Output (Linux)

```
Current Environment:
  Platform: linux
  Architecture: x64

pdf-poppler Configuration:
  Binary path: ...\pdf-poppler-binaries-linux\lib\linux\poppler-0.26-xvfb\bin

Installed Binary Packages:
  ✓ pdf-poppler-binaries-linux@0.0.3-beta
  ✓ pdf-poppler-binaries-win32@0.0.3-beta
  ✓ pdf-poppler-binaries-darwin@0.0.3-beta
```

## Benefits

- Same `package.json` works on all platforms
- No conditional dependencies needed
- CI/CD can test on multiple platforms
- Developers can work on any OS
