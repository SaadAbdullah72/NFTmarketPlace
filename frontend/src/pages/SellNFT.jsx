import React, { useState, useEffect } from 'react'
import { Tag, Clock, Info, CheckCircle, Loader2 } from 'lucide-react'
import { useAccount } from 'wagmi'
import { ethers } from 'ethers'
import { useToast } from '../context/ToastContext'
import { fetchMarketplaceData, MARKETPLACE_ADDRESS } from '../utils/marketplaceHelpers'
import { ensureSepoliaNetwork, checkBalance } from '../utils/web3Utils'
import MarketplaceABI from '../contracts/Marketplace.json'
import NFTCollectionABI from '../contracts/NFTCollection.json'

const SellNFT = () => {
  const { address } = useAccount()
  const { addToast, updateToast, removeToast } = useToast()
  const [sellType, setSellType] = useState('fixed') // 'fixed' or 'auction'
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('7') // days
  
  const [unlistedNfts, setUnlistedNfts] = useState([])
  const [selectedNftId, setSelectedNftId] = useState('') // Format "collectionAddress-tokenId"
  const [isLoading, setIsLoading] = useState(true)
  const [isListing, setIsListing] = useState(false)
  const [txStatus, setTxStatus] = useState('')
  const [previewNft, setPreviewNft] = useState(null)



  // 1. Fetch unlisted NFTs owned by user
  useEffect(() => {
    async function load() {
      if (!address) {
        setIsLoading(false)
        return
      }
      setIsLoading(true)
      const data = await fetchMarketplaceData()
      const myUnlisted = data.nfts.filter(
        n => !n.listed && n.owner?.toLowerCase() === address?.toLowerCase()
      )
      setUnlistedNfts(myUnlisted)
      if (myUnlisted.length > 0) {
        setSelectedNftId(`${myUnlisted[0].collectionAddress}-${myUnlisted[0].tokenId}`)
        setPreviewNft(myUnlisted[0])
      }
      setIsLoading(false)
    }
    load()
  }, [address])

  // Update preview when selection changes
  useEffect(() => {
    if (selectedNftId && unlistedNfts.length > 0) {
      const [col, tId] = selectedNftId.split('-')
      const target = unlistedNfts.find(
        n => n.collectionAddress === col && n.tokenId === tId
      )
      setPreviewNft(target || null)
    }
  }, [selectedNftId, unlistedNfts])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!window.ethereum) return alert('MetaMask not found!')
    if (!address) return alert('Connect wallet first!')
    if (!selectedNftId || !price || Number(price) <= 0) return alert('Select an NFT and valid price.')

    const [colAddr, tId] = selectedNftId.split('-')
    const priceWei = ethers.parseEther(price.toString())
    let toastId = addToast('Starting listing process...', 'loading', 0)

    try {
      setIsListing(true)
      setTxStatus('Checking network...')
      updateToast(toastId, { message: 'Checking network...' })
      const isSepolia = await ensureSepoliaNetwork()
      if (!isSepolia) {
        removeToast(toastId)
        return setIsLoading(false)
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      await checkBalance(signer) // Ensure enough ETH for gas costs of 2 transactions

      // Step 1: Approve Marketplace
      console.log("=== STEP 1: APPROVE START ===")
      setTxStatus('Approving Marketplace (Transaction 1/2)...')
      updateToast(toastId, { message: 'Step 1/2: Approving Marketplace...' })
      
      const nftContract = new ethers.Contract(colAddr, NFTCollectionABI.abi, signer)
      
      const approveGas = await nftContract.approve.estimateGas(MARKETPLACE_ADDRESS, BigInt(tId))
        .catch(() => 100000n)
      
      const approveTx = await nftContract.approve(MARKETPLACE_ADDRESS, BigInt(tId), {
        gasLimit: (approveGas * 120n) / 100n
      })
      console.log("Approve TX Hash:", approveTx.hash)
      await approveTx.wait()

      // Step 2: List Item
      console.log("=== STEP 2: LIST START ===")
      setTxStatus('Listing Item (Transaction 2/2)...')
      updateToast(toastId, { message: 'Step 2/2: Listing Item on Marketplace...' })
      
      const marketplace = new ethers.Contract(MARKETPLACE_ADDRESS, MarketplaceABI.abi, signer)
      
      const listGas = await marketplace.listItem.estimateGas(colAddr, BigInt(tId), priceWei)
        .catch(() => 500000n)
      
      const listTx = await marketplace.listItem(colAddr, BigInt(tId), priceWei, {
        gasLimit: (listGas * 120n) / 100n
      })
      console.log("List TX Hash:", listTx.hash)
      await listTx.wait()

      updateToast(toastId, { message: 'Item listed successfully!', type: 'success' })
      
      // Remove from unlisted list instantly visually
      setUnlistedNfts(prev => prev.filter(n => !(n.collectionAddress === colAddr && n.tokenId === tId)))
      setPrice('')
      setTxStatus('')
    } catch (err) {
      console.error("Listing Error:", err)
      addToast(`Listing failed: ${err.reason || err.message || "Could not complete listing"}`, 'error')
      setTxStatus('')
      removeToast(toastId)
    } finally {
      setIsListing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-10 text-center animate-pulse">
          <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl w-64 mx-auto mb-4"></div>
          <div className="h-6 bg-gray-100 dark:bg-gray-900 rounded-lg w-96 mx-auto"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-[2rem] h-[500px] animate-pulse border border-gray-200 dark:border-gray-700"></div>
          <div className="space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl w-full animate-pulse"></div>
            <div className="aspect-square bg-white dark:bg-gray-800 rounded-2xl animate-pulse border border-gray-200 dark:border-gray-700"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">List for Sale</h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">
          Choose an NFT from your wallet and list it on the marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
        {/* Main Form Area */}
        <div className="space-y-6">
          {unlistedNfts.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 p-12 text-center rounded-[2rem] border border-gray-200 dark:border-gray-700 shadow-xl">
              <h3 className="text-2xl font-bold mb-4">No unlisted NFTs found</h3>
              <p className="text-gray-500 mb-6">You either don't own any NFTs, or all of your assets are already listed.</p>
              <a href="/create" className="text-primary-600 font-bold hover:underline">Mint a new one</a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-8 rounded-[2rem] border border-gray-200 dark:border-gray-700 shadow-xl space-y-8 animate-fade-in">
              
              {/* Asset Selector */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Select NFT to Sell</label>
                <div className="relative">
                  <select
                    className="w-full px-6 py-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                    value={selectedNftId}
                    onChange={e => setSelectedNftId(e.target.value)}
                    required
                  >
                    <option value="" disabled>-- Choose an NFT --</option>
                    {unlistedNfts.map(nft => (
                      <option key={`${nft.collectionAddress}-${nft.tokenId}`} value={`${nft.collectionAddress}-${nft.tokenId}`}>
                        {nft.name} (Token ID: {nft.tokenId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sale Type Selector (Visual Only for now as Auction contract isn't fully integrated here) */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Type of Sale</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSellType('fixed')}
                    className={`p-6 border-2 rounded-2xl flex flex-col items-center justify-center transition-all ${
                      sellType === 'fixed' 
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' 
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-gray-900'
                    }`}
                  >
                    <Tag size={32} className={`mb-3 ${sellType === 'fixed' ? 'text-primary-500' : 'text-gray-400'}`} />
                    <span className="font-bold">Fixed Price</span>
                    <span className="text-xs font-medium mt-1 opacity-70">Sell at a set price</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                        alert("Auction listings are currently disabled in this builder. Sticking to Fixed Price.")
                        setSellType('fixed')
                    }}
                    className={`p-6 border-2 rounded-2xl flex flex-col items-center justify-center transition-all opacity-50 cursor-not-allowed ${
                      sellType === 'auction' 
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' 
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <Clock size={32} className={`mb-3 ${sellType === 'auction' ? 'text-primary-500' : 'text-gray-400'}`} />
                    <span className="font-bold">Timed Auction</span>
                    <span className="text-xs font-medium mt-1 opacity-70">Coming soon!</span>
                  </button>
                </div>
              </div>

              {/* Price Input */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-2">Price (ETH)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.001"
                      required
                      min="0.001"
                      className="w-full pl-6 pr-16 py-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all font-extrabold text-2xl appearance-none"
                      placeholder="0.00"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 font-bold text-gray-500">ETH</div>
                  </div>
                </div>
                
                {/* Fees summary */}
                <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-700 text-sm font-medium space-y-3">
                  <div className="flex justify-between items-center text-gray-500 dark:text-gray-400">
                    <span>Marketplace Service Fee</span>
                    <span>2.5%</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center font-bold text-gray-900 dark:text-white">
                    <span>Potential Earnings</span>
                    <span>{price ? (price * 0.975).toFixed(4) : '0.000'} ETH</span>
                  </div>
                </div>
              </div>

              {txStatus && (
                <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold p-4 rounded-xl text-sm flex items-center space-x-3">
                  <Loader2 className="animate-spin shrink-0" size={18} />
                  <span>{txStatus}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isListing}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                {isListing ? 'Processing...' : 'Complete Listing'}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Preview */}
        <div className="hidden lg:block space-y-6">
          <div className="font-bold flex items-center space-x-2 text-gray-700 dark:text-gray-300 items-center justify-center pb-4 border-b border-gray-200 dark:border-gray-800">
             <Info size={18} />
             <span>Preview</span>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-xl pointer-events-none sticky top-24">
            <div className="aspect-square bg-gray-200 dark:bg-gray-900 relative">
               {previewNft ? (
                  <img src={previewNft.image} alt={previewNft.name} className="w-full h-full object-cover" />
               ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-500 opacity-20"></div>
               )}
            </div>
            <div className="p-4 bg-white dark:bg-gray-800">
               <div className="text-xs text-primary-500 font-bold mb-1 truncate">
                 {previewNft ? `Contract: ${previewNft.collectionAddress.substring(0,8)}...` : 'Your Collection'}
               </div>
               <h4 className="font-extrabold text-lg truncate mb-3">
                 {previewNft ? previewNft.name : 'Your Awesome Item'}
               </h4>
               <div className="flex justify-between">
                 <div>
                   <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold block mb-0.5">Price</span>
                   <span className="font-bold">{price || '--'} ETH</span>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SellNFT
