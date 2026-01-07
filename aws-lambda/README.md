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

## Deploy to AWS

```bash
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

- **Runtime**: Node.js 18.x
- **Memory**: 512 MB (configurable in template.yaml)
- **Timeout**: 30 seconds
- **Binaries**: Uses `pdf-poppler-binaries-linux` (included in deployment package)

## Notes

- The Linux binaries include bundled Xvfb for headless PDF rendering
- For production, you'd typically read PDFs from S3 and write results back to S3
- Consider using Lambda Layers for the binaries if you have multiple functions

## Troubleshooting

### "Cannot find module 'pdf-poppler-core'"
Run `npm install` before deploying.

### "pdftocairo not found"
The binaries should be in `node_modules/pdf-poppler-binaries-linux/lib/linux/`. Verify they're included in your deployment.

### Timeout errors
Increase the timeout in `template.yaml` or reduce image scale/quality.
