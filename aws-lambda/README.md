# AWS Lambda Example

Deploy PDF conversion to AWS Lambda using SAM (Serverless Application Model).

## Prerequisites

- [AWS CLI](https://aws.amazon.com/cli/) configured with credentials
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
- Node.js 18+

## Setup

```bash
npm install
```

## Configuration

The handler uses the new class-based API with xvfb disabled:

```javascript
const { PdfPoppler } = require('pdf-poppler-core');

const poppler = new PdfPoppler({
    isLambda: true,
    preferXvfb: false  // Not needed with aws-2 binaries
});
```

This configuration:
- Explicitly marks the environment as Lambda
- Disables the xvfb wrapper (the aws-2 binaries work without it)

## Test Locally

Before deploying, test that everything works locally:

```bash
npm test
```

This runs the handler locally and verifies PDF conversion works.

## Test with SAM Local (Docker)

```bash
# Requires Docker running
sam local invoke PdfConverterFunction --event events/test.json
```

## Build and Deploy

```bash
# Build
sam build

# First time - guided deployment
sam deploy --guided

# Subsequent deployments
sam deploy
```

## Usage

After deployment, you'll get an API Gateway URL. Test it with:

```bash
curl -X POST https://your-api-id.execute-api.region.amazonaws.com/Prod/convert
```

## Architecture

- **Runtime**: Node.js 22.x
- **Memory**: 512 MB (configurable in template.yaml)
- **Timeout**: 30 seconds
- **Binaries**: Uses `pdf-poppler-binaries-aws-2` (compiled for Amazon Linux 2)

## API Reference

### PdfPoppler Configuration for Lambda

```javascript
const poppler = new PdfPoppler({
    isLambda: true,      // Enable Lambda mode
    preferXvfb: false    // Disable xvfb (recommended)
});
```

### Available Methods

```javascript
// Get PDF info
const info = await poppler.info('/tmp/document.pdf');

// Convert PDF to images
await poppler.convert('/tmp/document.pdf', {
    format: 'png',       // png, jpeg, tiff, pdf, ps, eps, svg
    out_dir: '/tmp',
    out_prefix: 'page',
    page: 1,             // null for all pages
    scale: 800
});

// Get embedded image data
const images = await poppler.imgdata('/tmp/document.pdf');
```

## Notes

- Lambda has a `/tmp` directory with 512 MB of storage
- For production, read PDFs from S3 and write results back to S3
- Consider using Lambda Layers for the binaries if you have multiple functions
- The `preferXvfb: false` setting avoids xvfb-related issues in Lambda

## Troubleshooting

### "Cannot find module 'pdf-poppler-core'"
Run `npm install` before deploying.

### "pdftocairo not found"
The binaries should be in `node_modules/pdf-poppler-binaries-aws-2/lib/`. Verify they're included in your deployment.

### Timeout errors
Increase the timeout in `template.yaml` or reduce image scale/quality.

### CRLF / `\r` errors
Make sure you're using `preferXvfb: false` - this avoids the xvfb-run script entirely.
