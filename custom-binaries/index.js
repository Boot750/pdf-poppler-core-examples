const os = require('os');
const fs = require('fs');
const path = require('path');

// Show environment configuration before loading pdf-poppler
console.log('=== Custom Binaries Example ===\n');
console.log('Environment Variables:');
console.log('  POPPLER_BINARY_PATH:', process.env.POPPLER_BINARY_PATH || '(not set)');
console.log('  POPPLER_BINARY_PACKAGE:', process.env.POPPLER_BINARY_PACKAGE || '(not set)');
console.log();

// Now load pdf-poppler (it reads env vars at load time)
const pdf = require('pdf-poppler-core');

async function main() {
    // Show resolved configuration
    console.log('Resolved Configuration:');
    console.log('  Platform:', os.platform());
    console.log('  Binary path:', pdf.path);
    console.log('  Using custom binaries:', pdf.isCustomBinaries || false);
    console.log('  Detected version:', pdf.version || 'unknown');
    console.log();

    // Verify binaries exist
    const binaries = ['pdfinfo', 'pdftocairo', 'pdfimages'];
    const ext = os.platform() === 'win32' ? '.exe' : '';

    console.log('Binary Check:');
    for (const bin of binaries) {
        const binPath = path.join(pdf.path, bin + ext);
        const exists = fs.existsSync(binPath);
        console.log(`  ${exists ? '✓' : '✗'} ${bin}${ext}`);
    }
    console.log();

    // Test with sample PDF if available
    const samplePdf = path.join(__dirname, 'sample.pdf');
    if (fs.existsSync(samplePdf)) {
        console.log('Testing Conversion:');
        try {
            const info = await pdf.info(samplePdf);
            console.log(`  ✓ PDF has ${info.pages} page(s)`);

            const outputDir = path.join(__dirname, 'output');
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            await pdf.convert(samplePdf, {
                format: 'png',
                out_dir: outputDir,
                out_prefix: 'custom-test',
                page: 1
            });
            console.log('  ✓ Conversion successful');
        } catch (error) {
            console.log(`  ✗ Error: ${error.message}`);
        }
    } else {
        console.log('(No sample.pdf found, skipping conversion test)');
    }

    console.log('\n=== Done ===');
}

main().catch(console.error);
