const fs = require('fs');
const path = require('path');
const { PdfPoppler } = require('pdf-poppler-core');

// Create a PdfPoppler instance for Lambda WITHOUT xvfb
// The aws-2 binaries should work without virtual display
const poppler = new PdfPoppler({
    isLambda: true,
    preferXvfb: false
});

// Lambda handler for PDF conversion
exports.handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    console.log('Platform:', process.platform);
    console.log('Binary path:', poppler.getPath());
    console.log('Is Lambda:', poppler.isLambdaEnvironment());
    console.log('Has bundled Xvfb:', poppler.hasBundledXvfb());

    try {
        // For this example, we'll use a bundled sample PDF
        // In production, you'd typically get the PDF from S3 or the event body
        const samplePdf = path.join(__dirname, 'sample.pdf');
        const outputDir = '/tmp';

        // Check if sample PDF exists
        if (!fs.existsSync(samplePdf)) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    error: 'sample.pdf not found',
                    message: 'Please include a sample.pdf in the Lambda package'
                })
            };
        }

        // Get PDF info
        console.log('Getting PDF info...');
        const info = await poppler.info(samplePdf);
        console.log('PDF info:', info);

        // Convert first page to PNG
        console.log('Converting to PNG...');
        const outputPrefix = `converted-${Date.now()}`;
        await poppler.convert(samplePdf, {
            format: 'png',
            out_dir: outputDir,
            out_prefix: outputPrefix,
            page: 1,
            scale: 800
        });

        // Check output
        const outputFiles = fs.readdirSync(outputDir)
            .filter(f => f.startsWith(outputPrefix));

        console.log('Output files:', outputFiles);

        // Read the converted image (for returning as base64)
        let imageBase64 = null;
        if (outputFiles.length > 0) {
            const imagePath = path.join(outputDir, outputFiles[0]);
            const imageBuffer = fs.readFileSync(imagePath);
            imageBase64 = imageBuffer.toString('base64');

            // Clean up
            fs.unlinkSync(imagePath);
        }

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                success: true,
                pdfInfo: {
                    pages: info.pages,
                    pageSize: info.page_size,
                    title: info.title
                },
                conversion: {
                    format: 'png',
                    outputFiles: outputFiles.length
                },
                imagePreview: imageBase64,
                environment: {
                    platform: process.platform,
                    binaryPath: poppler.getPath(),
                    isLambda: poppler.isLambdaEnvironment(),
                    hasBundledXvfb: poppler.hasBundledXvfb(),
                    nodeVersion: process.version
                }
            })
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message,
                stack: error.stack
            })
        };
    }
};