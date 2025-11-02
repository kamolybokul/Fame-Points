# Deploy script for Sepolia testnet
# Usage: 
#   $env:SEPOLIA_RPC_URL="your_rpc_url"
#   $env:MNEMONIC="your mnemonic phrase"
#   .\scripts\deploy-sepolia.ps1

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Deploying to Sepolia Testnet" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Check if required environment variables are set
if (-not $env:SEPOLIA_RPC_URL) {
    Write-Host "Error: SEPOLIA_RPC_URL environment variable is not set" -ForegroundColor Red
    Write-Host "Please set it using: `$env:SEPOLIA_RPC_URL='your_rpc_url'" -ForegroundColor Yellow
    exit 1
}

if (-not $env:MNEMONIC) {
    Write-Host "Error: MNEMONIC environment variable is not set" -ForegroundColor Red
    Write-Host "Please set it using: `$env:MNEMONIC='your mnemonic phrase'" -ForegroundColor Yellow
    exit 1
}

Write-Host "SEPOLIA_RPC_URL: $env:SEPOLIA_RPC_URL" -ForegroundColor Green
Write-Host "MNEMONIC: [HIDDEN]" -ForegroundColor Green
Write-Host ""

# Compile contracts
Write-Host "Compiling contracts..." -ForegroundColor Yellow
npm run compile
if ($LASTEXITCODE -ne 0) {
    Write-Host "Compilation failed!" -ForegroundColor Red
    exit 1
}

# Deploy to Sepolia
Write-Host "Deploying to Sepolia..." -ForegroundColor Yellow
npx hardhat deploy --network sepolia
if ($LASTEXITCODE -ne 0) {
    Write-Host "Deployment failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "Deployment completed successfully!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run 'cd ../frontend && npm run genabi' to generate ABI files" -ForegroundColor White

