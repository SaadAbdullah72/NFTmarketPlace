import React, { useState, useEffect } from 'react'
import { Filter, Search, Loader2, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchMarketplaceData } from '../utils/marketplaceHelpers'
import { useToast } from '../context/ToastContext'

const Explore = () => {
  const [filter, setFilter] = useState('all')
  const [nfts, setNfts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const { addToast } = useToast()

  useEffect(() => {
    load()
  }, [])

  const handleRefresh = () => {
    load()
  }

  async function load() {
    setIsLoading(true)
    const data = await fetchMarketplaceData()
    setNfts(data.nfts)
    setIsLoading(false)
  }

  const handleManualRefresh = async () => {
    addToast('Refreshing marketplace data...', 'info')
    await load()
    addToast('Marketplace updated', 'success')
  }

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden rounded-[3rem] p-10 md:p-16 glass-card mesh-gradient border-none">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-200 dark:to-white">
            Discover Digital <br/> Masterpieces
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 font-medium mb-10 leading-relaxed">
            Own, trade, and explore exclusive digital assets on the world's most sophisticated NFT marketplace.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="premium-button px-8 py-4 rounded-2xl text-white font-bold shadow-2xl shadow-primary-500/40">
              Start Exploring
            </button>
            <button onClick={handleManualRefresh} className="px-8 py-4 rounded-2xl bg-white/20 dark:bg-white/10 backdrop-blur-md border border-white/30 dark:border-white/5 font-bold hover:scale-105 transition-all">
               <span className="flex items-center gap-2">
                 <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
                 Sync Data
               </span>
            </button>
          </div>
        </div>
        
        {/* Abstract Background Element */}
        <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-96 h-96 bg-primary-500/20 blur-[100px] rounded-full animate-pulse-slow"></div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex space-x-2 overflow-x-auto p-1 bg-gray-100 dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 w-full md:w-auto">
          {['All Items', 'Art', 'Gaming', 'Music'].map(cat => (
            <button
              key={cat}
              className={`px-8 py-3 rounded-xl font-bold text-sm transition-all ${
                cat === 'All Items'
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-xl translate-y-[-2px]'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="relative w-full md:w-96 group">
          <input
            type="text"
            placeholder="Search assets, artists..."
            className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950/50 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all font-bold placeholder:text-gray-400"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={20} />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-[2.5rem] overflow-hidden h-[450px] animate-pulse">
              <div className="bg-gray-200 dark:bg-gray-800 h-72 w-full"></div>
              <div className="p-8 space-y-4">
                <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl w-3/4"></div>
                <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-lg w-1/2"></div>
                <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded-2xl w-full mt-6"></div>
              </div>
            </div>
          ))}
        </div>
      ) : nfts.length === 0 ? (
        <div className="text-center py-24 glass-card rounded-[3rem] p-12">
          <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <Filter size={40} className="text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-3xl font-black mb-4">Marketplace is Active</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-10 text-lg">
            No live listings found on Sepolia. Be the pioneer and mint the first artwork!
          </p>
          <Link to="/create" className="premium-button text-white font-bold py-4 px-10 rounded-2xl inline-block shadow-lg">
            Launch Your Studio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {nfts.map((nft, idx) => (
            <div 
              key={nft.id} 
              className="group glass-card rounded-[2.5rem] overflow-hidden hover:scale-[1.02] transition-all duration-500 block h-full flex flex-col animate-slide-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <Link to={`/nft/${nft.collectionAddress}/${nft.tokenId}`} className="relative aspect-[4/5] overflow-hidden block">
                <img 
                  src={nft.image} 
                  alt={nft.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {nft.listed && (
                  <div className="absolute top-5 right-5 z-20 bg-white/40 dark:bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/20">
                     <span className="text-xs font-black tracking-widest text-white drop-shadow-md">LIVE SALE</span>
                  </div>
                )}
              </Link>
              
              <div className="p-8 flex-1 flex flex-col justify-between relative">
                <div className="absolute -top-10 left-8 z-30">
                  <div className="w-16 h-16 rounded-2xl bg-white dark:bg-gray-900 border-4 border-white dark:border-gray-900 shadow-xl overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${nft.creator}`} alt="creator" />
                  </div>
                </div>

                <div className="pt-6">
                  <Link to={`/nft/${nft.collectionAddress}/${nft.tokenId}`}>
                    <h3 className="text-xl font-black mb-2 truncate group-hover:text-primary-500 transition-colors">
                      {nft.name}
                    </h3>
                  </Link>
                  <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                    Owner: <span className="text-primary-500">{nft.owner.substring(0,6)}...</span>
                  </p>
                </div>
                
                <div className="mt-10 flex items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800">
                  <div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Price</span>
                    <span className="text-lg font-black">{nft.listed ? `${(Number(nft.price) / 1e18).toFixed(3)} ETH` : 'Unlisted'}</span>
                  </div>
                  <Link 
                    to={`/nft/${nft.collectionAddress}/${nft.tokenId}`} 
                    className={`px-6 py-3 rounded-xl text-sm font-black transition-all ${
                      nft.listed 
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200'
                    }`}
                  >
                    {nft.listed ? 'Buy Now' : 'View'}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Explore
