import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

async function main() {
  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.PRIVATE_KEY;

  if (!rpcUrl || !privateKey) {
    throw new Error("Missing environment variables");
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  console.log("Deploying from:", wallet.address);

  // Read ABI and Bytecode from forge output
  const outPath = path.join(__dirname, "../out/CollectionFactory.sol/CollectionFactory.json");
  const contractJson = JSON.parse(fs.readFileSync(outPath, "utf8"));
  
  const abi = contractJson.abi;
  const bytecode = contractJson.bytecode.object;

  const factory = new ethers.ContractFactory(abi, bytecode, wallet);

  console.log("Sending deploy transaction...");
  const contract = await factory.deploy();
  
  console.log("Waiting for confirmation...");
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  console.log("CollectionFactory deployed to:", address);
}

main().catch(console.error);
