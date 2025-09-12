
const { spawn } = require('child_process');

async function testIntegration() {
  console.log('🔍 Running integration tests...\n');
  
  // Test 1: TypeScript compilation
  console.log('1️⃣  Testing TypeScript compilation...');
  try {
    const tsc = spawn('npx', ['tsc', '--noEmit'], { stdio: 'pipe' });
    await new Promise((resolve, reject) => {
      tsc.on('close', (code) => {
        if (code === 0) {
          console.log('✅ TypeScript compilation passed\n');
          resolve();
        } else {
          console.log('❌ TypeScript compilation failed\n');
          reject();
        }
      });
    });
  } catch (error) {
    console.log('❌ TypeScript test failed\n');
  }

  // Test 2: Build process
  console.log('2️⃣  Testing build process...');
  try {
    const build = spawn('npm', ['run', 'build'], { stdio: 'pipe' });
    await new Promise((resolve, reject) => {
      build.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Build process passed\n');
          resolve();
        } else {
          console.log('❌ Build process failed\n');
          reject();
        }
      });
    });
  } catch (error) {
    console.log('❌ Build test failed\n');
  }

  console.log('🎉 Integration tests completed!');
}

testIntegration().catch(console.error);
