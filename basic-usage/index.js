const path = require('path');
const fs = require('fs');
const { PdfPoppler } = require('pdf-poppler-core');

// Sample PDF file
const samplePdf = path.join(__dirname, 'sample.pdf');
const outputDir = path.join(__dirname, 'output');

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

async function main() {
    console.log('=== pdf-poppler-core Basic Usage Example ===\n');

    // Create a PdfPoppler instance (auto-detects platform)
    const poppler = new PdfPoppler();

    // Show configuration
    console.log('Configuration:');
    console.log('  Platform:', process.platform);
    console.log('  Binary path:', poppler.getPath());
    console.log('  Detected version:', poppler.getVersion() || 'unknown');
    console.log();

    // Check if sample PDF exists
    if (!fs.existsSync(samplePdf)) {
        console.error('Error: sample.pdf not found!');
        console.log('Please add a sample.pdf file to this directory.');
        process.exit(1);
    }

    try {
        // Get PDF info
        console.log('1. Getting PDF info...');
        const info = await poppler.info(samplePdf);
        console.log('   Title:', info.title || '(none)');
        console.log('   Pages:', info.pages);
        console.log('   Page size:', info.page_size);
        console.log();

        // Convert to PNG
        console.log('2. Converting to PNG...');
        await poppler.convert(samplePdf, {
            format: 'png',
            out_dir: outputDir,
            out_prefix: 'page',
            scale: 1024
        });

        const pngFiles = fs.readdirSync(outputDir).filter(f => f.endsWith('.png'));
        console.log('   Created', pngFiles.length, 'PNG file(s)');
        pngFiles.forEach(f => console.log('   -', f));
        console.log();

        // Convert to JPEG
        console.log('3. Converting to JPEG...');
        await poppler.convert(samplePdf, {
            format: 'jpeg',
            out_dir: outputDir,
            out_prefix: 'page-jpg',
            scale: 800
        });

        const jpgFiles = fs.readdirSync(outputDir).filter(f => f.endsWith('.jpg'));
        console.log('   Created', jpgFiles.length, 'JPEG file(s)');
        jpgFiles.forEach(f => console.log('   -', f));
        console.log();

        // Get image data
        console.log('4. Getting embedded image data...');
        const imgData = await poppler.imgdata(samplePdf);
        console.log('   Found', imgData.length, 'embedded image(s)');
        console.log();

        console.log('=== All tests passed! ===');
        console.log('Output files are in:', outputDir);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

main();