/**
 * Local test script - run before deploying to Lambda
 * This verifies the code works on your local machine
 */

const handler = require('./handler');

async function test() {
    console.log('=== Local Lambda Test ===\n');

    // Simulate Lambda event
    const event = {
        httpMethod: 'POST',
        path: '/convert',
        body: '{}'
    };

    try {
        const result = await handler.handler(event);
        console.log('\nResult:', JSON.stringify(JSON.parse(result.body), null, 2));

        if (result.statusCode === 200) {
            console.log('\n✓ Test passed! Ready to deploy.');
        } else {
            console.log('\n✗ Test failed with status:', result.statusCode);
            process.exit(1);
        }
    } catch (error) {
        console.error('\n✗ Test failed:', error.message);
        process.exit(1);
    }
}

test();
