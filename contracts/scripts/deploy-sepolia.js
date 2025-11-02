#!/usr/bin/env node

/**
 * Deploy script for Sepolia testnet
 * Usage:
 *   Set environment variables:
 *     - SEPOLIA_RPC_URL: Your Sepolia RPC URL
 *     - MNEMONIC: Your mnemonic phrase
 *   Then run: npm run deploy:sepolia:full
 * 
 * Or in PowerShell:
 *   $env:SEPOLIA_RPC_URL="your_rpc_url"
 *   $env:MNEMONIC="your mnemonic phrase"
 *   npm run deploy:sepolia:full
 * 
 * Or in Bash:
 *   export SEPOLIA_RPC_URL="your_rpc_url"
 *   export MNEMONIC="your mnemonic phrase"
 *   npm run deploy:sepolia:full
 */

const { execSync } = require('child_process');

console.log('=========================================');
console.log('Deploying to Sepolia Testnet');
console.log('=========================================\n');

// Check if required environment variables are set
if (!process.env.SEPOLIA_RPC_URL) {
  console.error('❌ Error: SEPOLIA_RPC_URL environment variable is not set');
  console.log('\nPlease set it using:');
  console.log('  PowerShell: $env:SEPOLIA_RPC_URL="your_rpc_url"');
  console.log('  Bash:       export SEPOLIA_RPC_URL="your_rpc_url"');
  process.exit(1);
}

if (!process.env.MNEMONIC) {
  console.error('❌ Error: MNEMONIC environment variable is not set');
  console.log('\nPlease set it using:');
  console.log('  PowerShell: $env:MNEMONIC="your mnemonic phrase"');
  console.log('  Bash:       export MNEMONIC="your mnemonic phrase"');
  process.exit(1);
}

console.log('✅ SEPOLIA_RPC_URL: ' + process.env.SEPOLIA_RPC_URL);
console.log('✅ MNEMONIC: [HIDDEN]\n');

// Compile contracts
console.log('📦 Compiling contracts...');
try {
  execSync('npm run compile', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Compilation failed!');
  process.exit(1);
}

// Deploy to Sepolia
console.log('\n🚀 Deploying to Sepolia...');
try {
  execSync('npx hardhat deploy --network sepolia', { stdio: 'inherit' });
} catch (error) {
  console.error('❌ Deployment failed!');
  process.exit(1);
}

console.log('\n=========================================');
console.log('✅ Deployment completed successfully!');
console.log('=========================================\n');
console.log('📝 Next steps:');
console.log('   1. Run "cd ../frontend && npm run genabi" to generate ABI files\n');

