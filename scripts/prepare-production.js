// Script to prepare the application for production deployment
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Preparing EchoGO for production deployment...');
console.log('---------------------------------------------');

// Step 1: Update the admin user credentials
console.log('\n📝 Step 1: Updating admin credentials...');
try {
  execSync('node scripts/update-admin-user.js', { stdio: 'inherit' });
  console.log('✅ Admin credentials updated successfully!');
} catch (error) {
  console.error('❌ Failed to update admin credentials:', error.message);
  process.exit(1);
}

// Step 2: Build the application
console.log('\n🔨 Step 2: Building the application...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Application built successfully!');
} catch (error) {
  console.error('❌ Failed to build the application:', error.message);
  process.exit(1);
}

// Step 3: Final validation
console.log('\n🔍 Step 3: Performing final validation...');
try {
  // Check that the build directory exists
  if (fs.existsSync(path.join(process.cwd(), '.next'))) {
    console.log('✅ Build directory exists');
  } else {
    throw new Error('Build directory not found');
  }
  
  // Optional: Add any other validation checks here
  
  console.log('✅ Validation complete!');
} catch (error) {
  console.error('❌ Validation failed:', error.message);
  process.exit(1);
}

console.log('\n🎉 Production preparation complete!');
console.log('---------------------------------------------');
console.log('You can now deploy the application to production.');
console.log('Default admin credentials:');
console.log('  Username: shashank');
console.log('  Email: vpsillusion@gmail.com');
console.log('---------------------------------------------'); 