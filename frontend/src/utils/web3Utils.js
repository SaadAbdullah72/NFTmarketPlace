import { ethers } from 'ethers'

export const SEPOLIA_CHAIN_ID = '0xaa36a7' // 11155111
export const SEPOLIA_CHAIN_ID_DECIMAL = 11155111

export async function ensureSepoliaNetwork() {
  if (!window.ethereum) return false
  
  const currentChainId = await window.ethereum.request({ method: 'eth_chainId' })
  
  if (currentChainId !== SEPOLIA_CHAIN_ID) {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      })
      // Give a tiny moment for the network change event to propagate
      await new Promise(r => setTimeout(r, 1000))
      return true
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask.
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID,
                chainName: 'Sepolia Test Network',
                rpcUrls: ['https://sepolia.drpc.org'],
                nativeCurrency: {
                  name: 'Sepolia ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          })
          await new Promise(r => setTimeout(r, 1000))
          return true
        } catch (addError) {
          console.error("Failed to add Sepolia network:", addError)
          return false
        }
      }
      console.error("Failed to switch to Sepolia network:", switchError)
      return false
    }
  }
  return true
}

export async function checkBalance(signer, requiredAmountWei = 0n) {
  const address = await signer.getAddress()
  const balance = await signer.provider.getBalance(address)
  
  // We need balance for the value + some gas (e.g. 0.01 ETH)
  const safeBuffer = ethers.parseEther('0.005') 
  const totalNeeded = requiredAmountWei + safeBuffer
  
  if (balance < totalNeeded) {
    throw new Error(`Insufficient Sepolia ETH. You have ${ethers.formatEther(balance)} ETH, but you need approx ${ethers.formatEther(totalNeeded)} ETH (including gas).`)
  }
  return true
}
