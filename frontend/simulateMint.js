import { ethers } from "ethers";
import dotenv from "dotenv";
import fs from "fs";

const FACTORY_ADDRESS = "0x5774c16117e47beccE1582Be4e06eE77dfc911c8";

const NFTCollectionABI = JSON.parse(fs.readFileSync('./src/contracts/NFTCollection.json', 'utf8'));
const CollectionFactoryABI = JSON.parse(fs.readFileSync('./src/contracts/CollectionFactory.json', 'utf8'));

dotenv.config({ path: "../.env" });

async function debugMint() {
  console.log("=== FULL TRANSACTION FLOW DEBUG ===");
  try {
    const rpcUrl = "https://sepolia.drpc.org";
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log(`1. Connected Signer: ${wallet.address}`);
    console.log(`2. RPC Endpoint: ${rpcUrl}`);

    // Step A: Find an owned collection
    const factoryContract = new ethers.Contract(FACTORY_ADDRESS, CollectionFactoryABI.abi, wallet);
    const collections = await factoryContract.getCollections(wallet.address);
    
    if (collections.length === 0) {
      console.log("No collections found for this wallet. Deploying one for testing...");
      const deployTx = await factoryContract.createCollection("Test Debug", "TDBG", 500, { gasLimit: 3000000 });
      await deployTx.wait();
      console.log(`Deployed new collection in TX: ${deployTx.hash}`);
    }
    
    // Refresh collections
    const collectionsUpdated = await factoryContract.getCollections(wallet.address);
    const collectionAddress = collectionsUpdated[collectionsUpdated.length - 1];
    
    console.log(`3. Using NFT Collection Contract: ${collectionAddress}`);
    
    const nftContract = new ethers.Contract(collectionAddress, NFTCollectionABI.abi, wallet);
    
    const owner = await nftContract.owner();
    console.log(`4. Contract Owner: ${owner}`);
    
    if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
      throw new Error("Signer is not the owner! Revert expected.");
    }
    
    const mockUri = `ipfs://debug-hash-${Date.now()}/metadata.json`;
    console.log(`5. URI Payload: ${mockUri}`);
    
    console.log("6. Estimating Gas...");
    const gasEstimate = await nftContract.mintNFT.estimateGas(wallet.address, mockUri);
    console.log(`Gas Estimation Successful: ${gasEstimate.toString()} gas units`);
    
    console.log("7. Sending Transaction...");
    const tx = await nftContract.mintNFT(wallet.address, mockUri, {
      gasLimit: ethers.toBigInt(500000) // Fallback limit
    });
    
    console.log(`Transaction Sent! Hash: ${tx.hash}`);
    console.log("8. Awaiting Confirmation...");
    
    const receipt = await tx.wait();
    console.log(`✅ Transaction Mined Successfully! Status: ${receipt.status} Block: ${receipt.blockNumber}`);

  } catch (error) {
    console.error("❌ Transaction Failed or Reverted!");
    console.error(error);
  }
}

debugMint();
