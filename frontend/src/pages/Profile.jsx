import React, { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { Link } from 'react-router-dom'
import { Settings, ExternalLink, Activity, Image as ImageIcon, Briefcase, ChevronRight, Loader2, RefreshCw } from 'lucide-react'
import { fetchMarketplaceData } from '../utils/marketplaceHelpers'
import { useToast } from '../context/ToastContext'

const Profile = () => {
  const { address, isConnected } = useAccount()
  const [activeTab, setActiveTab] = useState('Collected')
  const [data, setData] = useState({ nfts: [], collections: [] })
  const [isLoading, setIsLoading] = useState(true)
  const { addToast } = useToast()

  useEffect(() => {
    load()
  }, [address])

  const handleRefresh = async () => {
    addToast('Refreshing your portfolio...', 'info')
    await load()
    addToast('Portfolio updated', 'success')
  }

  async function load() {
    if (!address) return
    setIsLoading(true)
    const marketplaceData = await fetchMarketplaceData()
    setData(marketplaceData)
    setIsLoading(false)
  }

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
          <Briefcase size={40} className="text-gray-400" />
        </div>
        <h2 className="text-3xl font-extrabold mb-4">Connect Your Wallet</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md text-lg">
          Please connect your Web3 wallet to access your portfolio, created collections, and transaction history.
        </p>
      </div>
    )
  }

  const collectedNfts = data.nfts.filter(n => n.owner?.toLowerCase() === address?.toLowerCase())
  const createdNfts = data.nfts.filter(n => n.creator?.toLowerCase() === address?.toLowerCase())
  const listedNfts = data.nfts.filter(n => n.listed && n.seller?.toLowerCase() === address?.toLowerCase())
  const myCollections = data.collections.filter(c => c.owner?.toLowerCase() === address?.toLowerCase())

  let currentItems = []
  if (activeTab === 'Collected') currentItems = collectedNfts
  if (activeTab === 'Created') currentItems = createdNfts
  if (activeTab === 'Listings') currentItems = listedNfts
  if (activeTab === 'Collections') currentItems = myCollections

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Premium Profile Header */}
      <div className="relative">
        <div className="h-64 md:h-80 w-full rounded-[3rem] mesh-gradient shadow-2xl overflow-hidden relative border border-white/10">
          <div className="absolute inset-0 bg-black/10 dark:bg-black/40 backdrop-blur-[2px]"></div>
          {/* Decorative Elements */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-500/30 rounded-full blur-[120px]"></div>
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px]"></div>
        </div>
        
        <div className="max-w-6xl mx-auto px-8 relative -mt-24 md:-mt-32 flex flex-col items-center">
          <div className="w-40 h-40 md:w-52 md:h-52 rounded-[2.5rem] border-[6px] border-white dark:border-[#0a0a0f] glass-card flex items-center justify-center shadow-2xl z-10 overflow-hidden relative group rotate-3 hover:rotate-0 transition-transform duration-500">
             <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-purple-600/20 animate-pulse-slow"></div>
             <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${address}`} alt="avatar" className="w-full h-full object-cover p-2" />
          </div>
          
          <div className="mt-8 text-center">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">
              Collector Workspace
            </h1>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <span className="glass-card px-6 py-2.5 rounded-2xl flex items-center space-x-3 hover:scale-105 transition-transform">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                <span className="font-black text-sm tracking-widest uppercase opacity-70 truncate max-w-[200px]">{address}</span>
              </span>
              <div className="flex space-x-3">
                <a href={`https://sepolia.etherscan.io/address/${address}`} target="_blank" rel="noopener noreferrer" className="p-3 glass-card rounded-2xl hover:text-primary-500 transition-colors">
                  <ExternalLink size={20} />
                </a>
                <button onClick={handleRefresh} disabled={isLoading} className="p-3 glass-card rounded-2xl hover:text-primary-500 transition-colors">
                  <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto px-8">
        {[
          { label: 'NFTs Owned', value: collectedNfts.length, color: 'text-primary-500' },
          { label: 'Created', value: createdNfts.length, color: 'text-purple-500' },
          { label: 'Listed', value: listedNfts.length, color: 'text-pink-500' },
          { label: 'Brands', value: myCollections.length, color: 'text-blue-500' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-8 rounded-[2rem] flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-all duration-300">
            <span className={`text-xs font-black uppercase tracking-[0.2em] mb-3 opacity-50`}>{stat.label}</span>
            <span className={`text-4xl font-black ${stat.color} tracking-tighter`}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Refined Tabs */}
      <div className="max-w-6xl mx-auto px-8 pb-32">
        <div className="flex justify-center mb-12">
          <div className="inline-flex space-x-2 p-2 glass-card rounded-[2rem] border-white/5">
            {['Collected', 'Created', 'Collections', 'Listings'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-3.5 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${
                  activeTab === tab
                    ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/30'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Grid Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card rounded-[2.5rem] overflow-hidden h-[400px] animate-pulse">
                <div className="bg-gray-200 dark:bg-gray-800 h-64 w-full"></div>
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded-xl w-3/4"></div>
                  <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-lg w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : currentItems.length === 0 ? (
          <div className="glass-card rounded-[3rem] p-24 flex flex-col items-center text-center animate-slide-up">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800/50 rounded-[2rem] flex items-center justify-center mb-8">
              <ImageIcon size={48} className="text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="text-3xl font-black mb-4">No Vault Data</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-10 text-lg font-medium">
              Aapki collection mein abhi koi items nahi hain. Marketplace explore karein ya apna pehla NFT mint karein!
            </p>
            <Link to="/explore" className="premium-button text-white font-black py-4 px-10 rounded-2xl shadow-lg">
              Visit Showcase
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {currentItems.map((item, idx) => (
              <div 
                key={item.id || item.address} 
                className="group glass-card rounded-[2.5rem] overflow-hidden hover:scale-[1.02] transition-all duration-500 block flex flex-col animate-slide-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                {activeTab === 'Collections' ? (
                  <div className="p-10 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="w-16 h-16 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-8 text-primary-500 border border-primary-500/20">
                        <Briefcase size={32} />
                      </div>
                      <h3 className="text-2xl font-black mb-2 tracking-tighter">{item.name}</h3>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">{item.symbol}</p>
                      <div className="text-[10px] font-black font-mono bg-gray-50 dark:bg-black/50 p-4 rounded-xl truncate text-primary-500 border border-gray-100 dark:border-white/5">
                        {item.address}
                      </div>
                    </div>
                    <Link to="/create" className="mt-8 flex items-center justify-between text-sm font-black text-primary-500 group-hover:translate-x-2 transition-transform">
                      <span>MINT ASSET</span>
                      <ChevronRight size={20} />
                    </Link>
                  </div>
                ) : (
                  <>
                    <Link to={`/nft/${item.collectionAddress}/${item.tokenId}`} className="relative aspect-[4/5] overflow-hidden block">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {item.listed && (
                        <div className="absolute top-5 right-5 z-20 bg-white/40 dark:bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/20">
                           <span className="text-xs font-black tracking-widest text-white drop-shadow-md">LISTED</span>
                        </div>
                      )}
                    </Link>
                    <div className="p-8 flex-1 flex flex-col justify-between">
                      <div>
                        <Link to={`/nft/${item.collectionAddress}/${item.tokenId}`}>
                          <h3 className="text-xl font-black mb-2 truncate group-hover:text-primary-500 transition-colors">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">ID: #{item.tokenId}</p>
                      </div>
                      <div className="flex justify-between items-center mt-10">
                         <div>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Price</span>
                            <span className="text-lg font-black">{item.listed ? `${(Number(item.price)/1e18).toFixed(3)} ETH` : 'Not For Sale'}</span>
                         </div>
                        {!item.listed && activeTab === 'Collected' && address?.toLowerCase() === item.owner?.toLowerCase() && (
                          <Link to={`/nft/${item.collectionAddress}/${item.tokenId}`} className="premium-button text-white font-black px-6 py-3 rounded-xl shadow-lg shadow-primary-500/20">
                            List
                          </Link>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
