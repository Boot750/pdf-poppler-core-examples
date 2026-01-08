const os = require('os');
const fs = require('fs');
const path = require('path');
const { PdfPoppler } = require('pdf-poppler-core');

// Show environment configuration before creating instance
console.log('=== Custom Binaries Example ===\n');
console.log('Environment Variables:');
console.log('  POPPLER_BINARY_PATH:', process.env.POPPLER_BINARY_PATH || '(not set)');
console.log('  POPPLER_BINARY_PACKAGE:', process.env.POPPLER_BINARY_PACKAGE || '(not set)');
console.log('  POPPLER_VERSION:', process.env.POPPLER_VERSION || '(not set)');
console.log('  POPPLER_PREFER_XVFB:', process.env.POPPLER_PREFER_XVFB || '(not set)');
console.log();

async function main() {
    // Create instance - there are multiple ways to configure:

    // Option 1: Using environment variables (reads POPPLER_BINARY_PATH, etc.)
    const poppler = new PdfPoppler();

    // Option 2: Using explicit binary path
    // const poppler = PdfPoppler.withBinaryPath('/custom/path/to/poppler/bin');

    // Option 3: Using builder pattern
    // const config = PdfPoppler.configure()
    //     .withBinaryPath('/custom/path/to/poppler/bin')
    //     .withPreferXvfb(false)
    //     .withVersion('24.02')
    //     .build();
    // const poppler = new PdfPoppler(config);

    // Option 4: Using full config object
    // const poppler = new PdfPoppler({
    //     binaryPath: '/custom/path/to/poppler/bin',
    //     preferXvfb: false,
    //     version: '24.02'
    // });

    // Show resolved configuration
    console.log('Resolved Configuration:');
    console.log('  Platform:', os.platform());
    console.log('  Binary path:', poppler.getPath());
    console.log('  Detected version:', poppler.getVersion() || 'unknown');
    console.log('  Is Lambda:', poppler.isLambdaEnvironment());
    console.log('  Has bundled Xvfb:', poppler.hasBundledXvfb());
    console.log();

    // Show full config
    const config = poppler.getConfig();
    console.log('Full Config:');
    console.log('  platform:', config.platform);
    console.log('  isLambda:', config.isLambda);
    console.log('  isCI:', config.isCI);
    console.log('  preferXvfb:', config.preferXvfb);
    console.log();

    // Verify binaries exist
    const binaries = ['pdfinfo', 'pdftocairo', 'pdfimages'];
    const ext = os.platform() === 'win32' ? '.exe' : '';

    console.log('Binary Check:');
    for (const bin of binaries) {
        const binPath = path.join(poppler.getPath(), bin + ext);
        const exists = fs.existsSync(binPath);
        console.log(`  ${exists ? '✓' : '✗'} ${bin}${ext}`);
    }
    console.log();

    // Test with sample PDF if available
    const samplePdf = path.join(__dirname, 'sample.pdf');
    if (fs.existsSync(samplePdf)) {
        console.log('Testing Conversion:');
        try {
            const info = await poppler.info(samplePdf);
            console.log(`  ✓ PDF has ${info.pages} page(s)`);

            const outputDir = path.join(__dirname, 'output');
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            await poppler.convert(samplePdf, {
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