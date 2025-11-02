import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const CONTRACT_NAME = "FamePoints";

// <root>/FamePoints/contracts
const rel = "../contracts";

// <root>/FamePoints/frontend/abi
const outdir = path.resolve("./abi");

if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir);
}

const dir = path.resolve(rel);
const dirname = path.basename(dir);

const line =
  "\n===================================================================\n";

if (!fs.existsSync(dir)) {
  console.error(
    `${line}Unable to locate ${rel}. Expecting <root>/FamePoints/${dirname}${line}`
  );
  process.exit(1);
}

if (!fs.existsSync(outdir)) {
  console.error(`${line}Unable to locate ${outdir}.${line}`);
  process.exit(1);
}

const deploymentsDir = path.join(dir, "deployments");

function deployOnHardhatNode() {
  if (process.platform === "win32") {
    // Not supported on Windows
    return;
  }
  try {
    execSync(`./deploy-hardhat-node.sh`, {
      cwd: path.resolve("./scripts"),
      stdio: "inherit",
    });
  } catch (e) {
    console.error(`${line}Script execution failed: ${e}${line}`);
    process.exit(1);
  }
}

function readDeployment(chainName, chainId, contractName, optional) {
  const chainDeploymentDir = path.join(deploymentsDir, chainName);

  if (!fs.existsSync(chainDeploymentDir) && chainId === 31337) {
    // Try to auto-deploy the contract on hardhat node!
    deployOnHardhatNode();
  }

  if (!fs.existsSync(chainDeploymentDir)) {
    if (!optional) {
      console.error(
        `${line}Unable to locate '${chainDeploymentDir}' directory.\n\n1. Goto '${dirname}' directory\n2. Run 'npx hardhat deploy --network ${chainName}'.${line}`
      );
      process.exit(1);
    }
    // For optional deployments, just skip silently
    console.log(`Skipping ${chainName} (${chainId}): deployment not found`);
    return undefined;
  }

  const contractFile = path.join(chainDeploymentDir, `${contractName}.json`);
  if (!fs.existsSync(contractFile)) {
    if (!optional) {
      console.error(
        `${line}Contract file '${contractFile}' not found.${line}`
      );
      process.exit(1);
    }
    console.log(`Skipping ${chainName} (${chainId}): contract file not found`);
    return undefined;
  }

  try {
    const jsonString = fs.readFileSync(contractFile, "utf-8");
    const obj = JSON.parse(jsonString);
    obj.chainId = chainId;
    obj.chainName = chainName;
    return obj;
  } catch (e) {
    if (!optional) {
      console.error(
        `${line}Error reading deployment file '${contractFile}': ${e}${line}`
      );
      process.exit(1);
    }
    console.log(`Skipping ${chainName} (${chainId}): error reading deployment file`);
    return undefined;
  }
}

// Read all available deployments
const deployments = {
  localhost: readDeployment("localhost", 31337, CONTRACT_NAME, false /* required */),
  sepolia: readDeployment("sepolia", 11155111, CONTRACT_NAME, true /* optional */),
};

// Find the first available deployment to use as ABI source
let abiSource = deployments.localhost || deployments.sepolia;
if (!abiSource) {
  console.error(
    `${line}No deployments found. Please deploy the contract first.${line}`
  );
  process.exit(1);
}

// Verify all deployments have the same ABI
const abiString = JSON.stringify(abiSource.abi);
for (const [chainName, deployment] of Object.entries(deployments)) {
  if (deployment && JSON.stringify(deployment.abi) !== abiString) {
    console.warn(
      `Warning: ABI mismatch detected for ${chainName}. Using ABI from ${abiSource.chainName || 'localhost'}.`
    );
  }
}


// Generate ABI file
const tsCode = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: abiSource.abi }, null, 2)} as const;
\n`;

// Generate addresses file with only existing deployments
const addressEntries = [];
if (deployments.localhost) {
  addressEntries.push(
    `  "31337": { address: "${deployments.localhost.address}", chainId: 31337, chainName: "hardhat" }`
  );
}
if (deployments.sepolia) {
  addressEntries.push(
    `  "11155111": { address: "${deployments.sepolia.address}", chainId: 11155111, chainName: "sepolia" }`
  );
}

const tsAddresses = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}Addresses = { 
${addressEntries.join(",\n")}
};
`;

console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}ABI.ts`)}`);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}Addresses.ts`)}`);
console.log("Deployments found:");
if (deployments.localhost) {
  console.log(`  - localhost (31337): ${deployments.localhost.address}`);
}
if (deployments.sepolia) {
  console.log(`  - sepolia (11155111): ${deployments.sepolia.address}`);
}

fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}ABI.ts`), tsCode, "utf-8");
fs.writeFileSync(
  path.join(outdir, `${CONTRACT_NAME}Addresses.ts`),
  tsAddresses,
  "utf-8"
);

