const os = require('os');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-poppler-core');

async function main() {
    console.log('=== Cross-Platform Development Example ===\n');

    // Show platform info
    console.log('Current Environment:');
    console.log('  Platform:', os.platform());
    console.log('  Architecture:', os.arch());
    console.log('  Node.js:', process.version);
    console.log();

    // Show pdf-poppler configuration
    console.log('pdf-poppler Configuration:');
    console.log('  Binary path:', pdf.path);
    console.log('  Is Lambda:', pdf.isLambda);
    console.log('  Has bundled Xvfb:', pdf.hasBundledXvfb);
    console.log('  Using custom binaries:', pdf.isCustomBinaries || false);
    console.log('  Detected version:', pdf.version || 'unknown');
    console.log();

    // Show which binary packages are installed
    console.log('Installed Binary Packages:');
    const packages = [
        'pdf-poppler-binaries-linux',
        'pdf-poppler-binaries-win32',
        'pdf-poppler-binaries-darwin'
    ];

    for (const pkg of packages) {
        try {
            const pkgPath = require.resolve(pkg);
            const pkgJson = require(`${pkg}/package.json`);
            console.log(`  ✓ ${pkg}@${pkgJson.version}`);
        } catch (e) {
            console.log(`  ✗ ${pkg} (not installed)`);
        }
    }
    console.log();

    // Verify binary exists
    const binaryName = os.platform() === 'win32' ? 'pdftocairo.exe' : 'pdftocairo';
    const binaryPath = path.join(pdf.path, binaryName);
    console.log('Binary Check:');
    console.log(`  Looking for: ${binaryPath}`);
    console.log(`  Exists: ${fs.existsSync(binaryPath)}`);
    console.log();

    // Test conversion if sample.pdf exists
    const samplePdf = path.join(__dirname, 'sample.pdf');
    if (fs.existsSync(samplePdf)) {
        console.log('Testing Conversion:');
        try {
            const info = await pdf.info(samplePdf);
            console.log(`  ✓ PDF info: ${info.pages} page(s), ${info.page_size}`);

            const outputDir = path.join(__dirname, 'output');
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            await pdf.convert(samplePdf, {
                format: 'png',
                out_dir: outputDir,
                out_prefix: 'test',
                page: 1,
                scale: 400
            });

            const outputs = fs.readdirSync(outputDir).filter(f => f.endsWith('.png'));
            console.log(`  ✓ Conversion: Created ${outputs.length} file(s)`);
        } catch (error) {
            console.log(`  ✗ Error: ${error.message}`);
        }
    } else {
        console.log('Skipping conversion test (no sample.pdf found)');
    }

    console.log('\n=== Done ===');
}

main().catch(console.error);
