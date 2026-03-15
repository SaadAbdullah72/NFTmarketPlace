# OpusSea: The Elite NFT Marketplace

OpusSea is a world-class, premium digital asset marketplace engineered for high-fidelity asset creation and collection. It features a sophisticated glass-morphic UI, an advanced multi-step creation wizard, and a legendary "8k resolution" home experience.

## 💎 Features

- **Elite UI/UX**: A global design language featuring mesh gradients, glass-morphism, and staggered micro-animations.
- **Opus Journey**: A cinematic guided entry into the marketplace ecosystem.
- **Protocol 8k**: An explosive, high-fidelity minting studio designed for masterwork assets.
- **Advanced Creation Wizard**: A 3-step intelligent wizard for seamless single-minting or full brand collection deployment.
- **Robust IPFS Integration**: Automated two-step metadata persistence ensuring decentralized asset integrity.

## 🚀 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, Framer Motion.
- **Blockchain**: Solidity (Foundry), Wagmi, Ethers.js, Sepolia Testnet.
- **Storage**: Pinata IPFS.

## 🛠️ Setup & Installation

### Prerequisites

- Node.js (v18+)
- Metamask (Connected to Sepolia Network)
- Pinata API Keys

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/SaadAbdullah72/NFTmarketPlace.git
   cd NFTmarketPlace
   ```

2. Install dependencies:
   ```bash
   # Root foundry dependencies
   forge install

   # Frontend dependencies
   cd frontend
   npm install
   ```

3. Configuration:
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_PINATA_JWT=your_jwt_here
   ```

4. Run the application:
   ```bash
   npm run dev
   ```

## 📜 Smart Contracts

The project uses a Factory-Collection architecture:
- **CollectionFactory**: Deploys new `NFTCollection` contracts.
- **NFTCollection**: Individual ERC721 collections with custom branding.

## 🎨 Professional Showcase

Check the [walkthrough](brain/walkthrough.md) (if available locally) for high-resolution screenshots and session recordings of the elite interface.

---

*Architected by Antigravity*
