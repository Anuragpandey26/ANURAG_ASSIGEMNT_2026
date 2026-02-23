import { authService } from './src/modules/auth/auth.service.js';

async function testLogin(email, password) {
    try {
        const result = await authService.login(email, password);
        console.log(`Login SUCCESS for ${email}`);
    } catch (err) {
        console.log(`Login FAILED for ${email}: ${err.message}`);
    }
}

async function main() {
    console.log('--- Testing System Logins ---');
    await testLogin('admin@pathlab.com', 'admin123');
    await testLogin('tech@pathlab.com', 'tech123');
    console.log('--- Test Complete ---');
    process.exit(0);
}

main();
