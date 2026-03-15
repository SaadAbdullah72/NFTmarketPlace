import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ExternalLink, Clock, Tag, User, Activity, ShieldCheck, Loader2 } from 'lucide-react'
import { useAccount } from 'wagmi'
import { ethers } from 'ethers'
import { useToast } from '../context/ToastContext'
import { fetchMarketplaceData, MARKETPLACE_ADDRESS } from '../utils/marketplaceHelpers'
import { ensureSepoliaNetwork, checkBalance } from '../utils/web3Utils'
import MarketplaceABI from '../contracts/Marketplace.json'

const NFTDetail = () => {
  const { collectionAddress, tokenId } = useParams()
  const { address } = useAccount()
  const { addToast, updateToast, removeToast } = useToast()
  const [nft, setNft] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [txStatus, setTxStatus] = useState('')
  const [isBuying, setIsBuying] = useState(false)



  const loadData = async () => {
    setIsLoading(true)
    const data = await fetchMarketplaceData()
    const foundNft = data.nfts.find(
      n => n.collectionAddress.toLowerCase() === collectionAddress?.toLowerCase()
      && n.tokenId === tokenId
    )
    setNft(foundNft)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [collectionAddress, tokenId])

  const handleBuy = async () => {
    if (!window.ethereum) return addToast('MetaMask not found!', 'error')
    if (!address) return addToast("Please connect wallet first!", 'error')
    if (!nft || !nft.listed) return

    let toastId = addToast('Initializing purchase...', 'loading', 0)
    try {
      setIsBuying(true)
      setTxStatus('Checking network...')
      updateToast(toastId, { message: 'Checking network...' })
      const isSepolia = await ensureSepoliaNetwork()
      if (!isSepolia) {
        removeToast(toastId)
        return setIsLoading(false)
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      updateToast(toastId, { message: 'Checking balance...' })
      await checkBalance(signer, BigInt(nft.price)) // Ensure enough ETH for price + gas
      
      const marketplace = new ethers.Contract(MARKETPLACE_ADDRESS, MarketplaceABI.abi, signer)

      console.log("=== BUY ITEM START ===")
      console.log("Args:", [collectionAddress, tokenId, nft.price])

      setTxStatus('Estimating gas...')
      updateToast(toastId, { message: 'Estimating gas...' })
      const gasLimit = await marketplace.buyItem.estimateGas(collectionAddress, BigInt(tokenId), {
        value: BigInt(nft.price)
      }).catch(err => {
        console.warn("Gas estimation failed, using fallback:", err)
        return 500000n
      })

      setTxStatus('Prompting wallet...')
      updateToast(toastId, { message: 'Waiting for wallet approval...' })
      const tx = await marketplace.buyItem(collectionAddress, BigInt(tokenId), {
        value: BigInt(nft.price),
        gasLimit: (gasLimit * 120n) / 100n
      })

      console.log("Buy TX Hash:", tx.hash)
      setTxStatus(`Purchase submitted. Waiting for confirmation...`)
      updateToast(toastId, { message: 'Transaction submitted. Waiting for confirmation...' })
      
      await tx.wait()
      updateToast(toastId, { message: 'Purchase successful!', type: 'success' })
      setTimeout(loadData, 2000)
    } catch (error) {
      console.error("Buy Error:", error)
      addToast(`Error: ${error.reason || error.message || "Purchase failed"}`, 'error')
      setTxStatus('')
      removeToast(toastId)
    } finally {
      setIsBuying(false)
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto py-8">
        <div className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-3xl animate-pulse"></div>
        <div className="space-y-8 py-4 px-2">
          <div className="h-14 bg-gray-200 dark:bg-gray-800 rounded-xl w-3/4 animate-pulse"></div>
          <div className="h-20 bg-gray-100 dark:bg-gray-900 rounded-2xl w-full animate-pulse"></div>
          <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-3xl w-full animate-pulse"></div>
          <div className="h-32 bg-gray-100 dark:bg-gray-900 rounded-2xl w-full animate-pulse"></div>
        </div>
      </div>
    )
  }

  if (!nft) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-bold mb-4">NFT Not Found</h2>
        <p className="text-gray-500 mb-8">This token does not exist or has not been indexed yet.</p>
        <Link to="/explore" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-xl transition-colors">
          Back to Explore
        </Link>
      </div>
    )
  }

  const isOwner = nft.owner?.toLowerCase() === address?.toLowerCase()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto py-8">
      {/* Media Section */}
      <div className="space-y-6">
        <div className="rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-2xl bg-white dark:bg-gray-900 aspect-square group">
          <img 
            src={nft.image} 
            alt={nft.name} 
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500 origin-center"
          />
        </div>
        
        {/* Properties / Attributes (Mock for now since we don't have tokenURI metadata integration yet) */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 font-bold flex items-center space-x-2">
            <Tag size={18} />
            <span>Properties</span>
          </div>
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 p-3 rounded-xl text-center">
              <span className="text-primary-600 dark:text-primary-400 text-xs font-bold uppercase tracking-wider block mb-1">Contract</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate block" title={nft.collectionAddress}>
                {nft.collectionAddress.substring(0,8)}...
              </span>
            </div>
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 p-3 rounded-xl text-center">
              <span className="text-primary-600 dark:text-primary-400 text-xs font-bold uppercase tracking-wider block mb-1">Token ID</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm px-1">
                {nft.tokenId}
              </span>
            </div>
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 p-3 rounded-xl text-center">
              <span className="text-primary-600 dark:text-primary-400 text-xs font-bold uppercase tracking-wider block mb-1">Chain</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                Sepolia
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">
            {nft.name}
          </h1>
          <div className="flex space-x-6 text-sm font-medium border-b border-gray-200 dark:border-gray-800 pb-6 mb-6">
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 dark:text-gray-400">Current Owner</span>
              <a href={`https://sepolia.etherscan.io/address/${nft.owner}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 cursor-pointer">
                {nft.owner.substring(0,6)}...{nft.owner.substring(38)}
              </a>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-500 dark:text-gray-400">Creator</span>
              <a href={`https://sepolia.etherscan.io/address/${nft.creator}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 cursor-pointer">
                {nft.creator.substring(0,6)}...{nft.creator.substring(38)}
              </a>
            </div>
          </div>
        </div>

        {/* Pricing Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-md p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100 dark:bg-primary-900/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="mb-8 relative z-10">
            <span className="block text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{nft.listed ? 'Current Price' : 'Status'}</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                {nft.listed ? `${(Number(nft.price)/1e18).toFixed(4)}` : 'Not Listed for Sale'}
              </span>
              {nft.listed && <span className="text-xl font-bold text-gray-500 dark:text-gray-400">ETH</span>}
            </div>
          </div>
          
          <div className="flex flex-col space-y-3 relative z-10">
            {nft.listed ? (
              !isOwner ? (
                <button onClick={handleBuy} disabled={isBuying} className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex justify-center items-center gap-2">
                  {isBuying && <Loader2 className="animate-spin" size={20} />}
                  {isBuying ? 'Completing Purchase...' : 'Buy Now'}
                </button>
              ) : (
                <button disabled className="w-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold py-4 rounded-xl cursor-not-allowed">
                  You own this listed item
                </button>
              )
            ) : (
              isOwner ? (
                <Link to="/sell" className="w-full text-center bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all">
                  List for Sale
                </Link>
              ) : (
                <button disabled className="w-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold py-4 rounded-xl cursor-not-allowed">
                  Item is not for sale
                </button>
              )
            )}
            {txStatus && <div className="text-primary-600 dark:text-primary-400 text-sm font-bold text-center animate-pulse mt-2">{txStatus}</div>}
          </div>
        </div>

        {/* Description Accordion */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 font-bold flex items-center space-x-2">
            <User size={18} />
            <span>Description</span>
          </div>
          <div className="p-5 text-gray-600 dark:text-gray-300 leading-relaxed text-sm font-medium">
            This is an authentic NFT freshly minted on the Sepolia Testnet from collection <span className="font-mono text-xs">{nft.collectionAddress}</span>.
          </div>
        </div>

      </div>
    </div>
  )
}

export default NFTDetail
