import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass, TrendingUp, Sparkles, Loader2 } from 'lucide-react'
import { fetchMarketplaceData } from '../utils/marketplaceHelpers'

const Home = () => {
  const [featuredNfts, setFeaturedNfts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      // UI Tasks:
      // [x] Implement Global Premium Design System (Gradients, Glassmorphism, Typography)
      // [x] Refactor Navbar for Elite Aesthetic (Blur & Sticky)
      // [x] Redesign NFT Cards with Hover-Tilt & Micro-animations
      // [/] Redesign Home Page with Premium Hero & Showcase
      // [ ] Overhaul 'Create Studio' with Step-by-Step Wizard UI
      // [x] Enhance Profile Page with dynamic stats and premium layout
      // [ ] Final Polish: Staggered animations and smooth scroll transitions
      const data = await fetchMarketplaceData()
      // Show only listed NFTs, or if none listed, show recently minted
      let displayNfts = data.nfts.filter(nft => nft.listed)
      if (displayNfts.length === 0) {
        displayNfts = data.nfts.slice(-3) // Just show something if nothing listed
      }
      setFeaturedNfts(displayNfts.slice(0, 3))
      setIsLoading(false)
    }
    load()
  }, [])

  return (
    <div className="space-y-24 animate-fade-in pb-32">
      {/* Elite Hero Section */}
      <section className="relative overflow-hidden rounded-[4rem] mesh-gradient p-12 md:p-24 border-none shadow-2xl">
        <div className="absolute inset-0 bg-white/5 dark:bg-black/20 backdrop-blur-[2px]"></div>
        
        {/* Floating Abstract Shapes */}
        <div className="absolute top-10 right-20 w-64 h-64 bg-primary-500/20 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px] animate-pulse-slow"></div>

        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center space-x-3 bg-white/10 dark:bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full mb-10 text-xs font-black uppercase tracking-[0.3em] border border-white/20 shadow-xl">
            <Sparkles size={16} className="text-primary-400" />
            <span className="text-gray-900 dark:text-white">Next-Gen Digital Assets</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9] bg-clip-text text-transparent bg-gradient-to-b from-gray-950 to-gray-700 dark:from-white dark:to-gray-400">
            Mint. Collect. <br />
            <span className="text-primary-600 dark:text-primary-500">Transcend.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 font-medium max-w-2xl mb-12 leading-relaxed">
            Experience the world's most sophisticated decentralized marketplace. Premium assets for the elite collector.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6">
            <Link
              to="/explore"
              className="premium-button px-12 py-5 rounded-3xl text-white font-black text-lg shadow-2xl shadow-primary-500/40 hover:scale-105 transition-all"
            >
              <span className="flex items-center gap-3">
                <Compass size={22} />
                Explore Vault
              </span>
            </Link>
            <Link
              to="/create"
              className="px-12 py-5 rounded-3xl bg-white/20 dark:bg-white/10 backdrop-blur-md border border-white/30 dark:border-white/5 font-black text-lg hover:bg-white/30 transition-all hover:scale-105"
            >
              Launch Studio
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & Stats Section */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto px-8">
        {[
          { label: 'Network', value: 'Sepolia' },
          { label: 'Security', value: 'High' },
          { label: 'Fee', value: '0.0%' },
          { label: 'Speed', value: 'Instant' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-10 rounded-[2.5rem] flex flex-col items-center justify-center text-center hover:scale-105 transition-transform">
             <span className="text-[10px] font-black uppercase tracking-[.4em] opacity-40 mb-3">{stat.label}</span>
             <span className="text-3xl font-black tracking-tight">{stat.value}</span>
          </div>
        ))}
      </section>

      {/* The Opus Journey - Elite Cards */}
      <section className="max-w-7xl mx-auto px-8 py-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">The Opus Journey</h2>
          <p className="text-gray-500 font-bold uppercase tracking-[.3em] text-[10px]">Architecting Your Digital Sovereignty</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-stretch">
          {/* Card 1: Discovery */}
          <div className="group glass-card rounded-[3.5rem] p-12 transition-all duration-700 hover:-translate-y-4 hover:shadow-primary-500/10 flex flex-col justify-between border-dashed dark:border-white/10">
            <div className="space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-primary-500/10 flex items-center justify-center text-primary-500 group-hover:bg-primary-500 group-hover:text-white transition-all">
                <Compass size={32} />
              </div>
              <h3 className="text-3xl font-black tracking-tight">Discovery</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                Explore the world's most curated vault of high-fidelity digital assets.
              </p>
            </div>
            <Link to="/explore" className="mt-12 text-xs font-black uppercase tracking-widest text-primary-500 flex items-center gap-2 group-hover:gap-4 transition-all">
              Initialize Recon &rarr;
            </Link>
          </div>

          {/* Card 2: THE 8K MINT CARD (TABAHI DESIGN) */}
          <div className="group relative rounded-[4rem] p-1 flex flex-col transition-all duration-1000 hover:scale-105 hover:rotate-1 shadow-3xl overflow-hidden min-h-[500px]">
            {/* 8K Explosive Background */}
            <div className="absolute inset-0 mesh-gradient-gold opacity-100 group-hover:opacity-90 transition-opacity"></div>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm group-hover:backdrop-blur-none transition-all"></div>
            <div className="absolute inset-0 card-shine opacity-60"></div>
            
            {/* Animated Glow Orbs */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-yellow-500/30 rounded-full blur-[80px] group-hover:scale-150 transition-transform duration-1000"></div>
            <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-orange-600/30 rounded-full blur-[80px] group-hover:scale-150 transition-transform duration-1000"></div>

            <div className="relative z-10 p-12 flex flex-col justify-between h-full">
              <div className="space-y-8">
                <div className="inline-flex items-center space-x-2 bg-yellow-500/20 backdrop-blur-xl px-4 py-2 rounded-full border border-yellow-500/30">
                  <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                  <span className="text-[12px] font-black text-yellow-400 uppercase tracking-widest">Protocol 8k</span>
                </div>
                
                <div>
                  <h3 className="text-5xl font-black tracking-tighter text-white mb-4 text-glow-gold">
                    Forge <br /> <span className="text-yellow-400">Masterwork</span>
                  </h3>
                  <p className="text-gray-300 font-medium text-lg leading-relaxed max-w-[200px]">
                    Execute the ultimate minting protocol. 8K fidelity guaranteed.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <Link 
                  to="/create" 
                  className="w-full bg-white text-black py-6 rounded-3xl font-black text-center block shadow-2xl hover:bg-yellow-400 transition-colors transform active:scale-95 group-hover:shadow-yellow-500/40"
                >
                  START TABAHI 🚀
                </Link>
                <div className="flex justify-between items-center px-4">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">High Res Assets</span>
                  <span className="text-[10px] font-black text-yellow-400 uppercase tracking-widest">On-Chain Alpha</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Transcendence */}
          <div className="group glass-card rounded-[3.5rem] p-12 transition-all duration-700 hover:-translate-y-4 hover:shadow-purple-500/10 flex flex-col justify-between border-dashed dark:border-white/10">
            <div className="space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all">
                <TrendingUp size={32} />
              </div>
              <h3 className="text-3xl font-black tracking-tight">Legacy</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                Build your digital empire and transcend the traditional boundaries of ownership.
              </p>
            </div>
            <Link to="/profile" className="mt-12 text-xs font-black uppercase tracking-widest text-purple-500 flex items-center gap-2 group-hover:gap-4 transition-all">
              Vault Dashboard &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Drop Section */}
      <section className="px-8">
        <div className="flex items-end justify-between mb-16">
          <div className="space-y-2">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter flex items-center gap-4">
              <TrendingUp size={40} className="text-primary-500" />
              Elite Drops
            </h2>
            <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs">Recently Authenticated Assets</p>
          </div>
          <Link to="/explore" className="text-primary-500 font-black tracking-widest text-xs uppercase hover:underline decoration-2 underline-offset-8">
            View All collections &rarr;
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card rounded-[3rem] overflow-hidden h-[500px] animate-pulse">
                <div className="bg-gray-200 dark:bg-gray-800 h-80 w-full"></div>
                <div className="p-10 space-y-4">
                  <div className="h-4 bg-gray-100 dark:bg-gray-900 rounded-full w-1/3"></div>
                  <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-2xl w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : featuredNfts.length === 0 ? (
          <div className="text-center py-24 glass-card rounded-[4rem] border-dashed border-2 border-gray-200 dark:border-gray-800">
            <Sparkles size={60} className="mx-auto mb-8 text-gray-300 dark:text-gray-700" />
            <h3 className="text-3xl font-black mb-4">No Active Drops</h3>
            <p className="text-gray-500 font-medium mb-12 max-w-md mx-auto">Be the first to mint a masterwork and feature it on our global showcase.</p>
            <Link to="/create" className="premium-button text-white font-black py-5 px-12 rounded-[2rem] shadow-xl">Start Minting</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {featuredNfts.map((nft, idx) => (
              <div 
                key={nft.id} 
                className="group glass-card rounded-[3rem] overflow-hidden hover:scale-[1.02] transition-all duration-700 flex flex-col animate-slide-up"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <Link to={`/nft/${nft.collectionAddress}/${nft.tokenId}`} className="relative aspect-[4/5] overflow-hidden">
                  <img 
                    src={nft.image} 
                    alt={nft.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xl border border-white/20 overflow-hidden">
                       <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${nft.creator}`} alt="creator" />
                    </div>
                    <span className="text-white text-xs font-black tracking-widest uppercase truncate max-w-[120px]">
                      {nft.creator.substring(0,8)}...
                    </span>
                  </div>
                </Link>
                
                <div className="p-10 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="text-2xl font-black mb-2 tracking-tighter truncate group-hover:text-primary-500 transition-colors">
                      {nft.name}
                    </h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Asset ID: #{nft.tokenId}</p>
                  </div>
                  
                  <div className="flex justify-between items-center pt-8 border-t border-gray-100 dark:border-gray-800">
                    <div>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Value</span>
                      <span className="text-xl font-black">{nft.listed ? `${(Number(nft.price) / 1e18).toFixed(3)} ETH` : 'Authenticating'}</span>
                    </div>
                    <Link 
                      to={`/nft/${nft.collectionAddress}/${nft.tokenId}`} 
                      className={`px-8 py-4 rounded-2xl text-xs font-black tracking-[0.2em] uppercase transition-all ${
                        nft.listed 
                        ? 'bg-primary-600 text-white shadow-xl shadow-primary-500/20' 
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200'
                      }`}
                    >
                      {nft.listed ? 'Acquire' : 'Examine'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
