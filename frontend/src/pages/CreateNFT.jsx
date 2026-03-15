import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, Image as ImageIcon, Loader2, PlusCircle, PenTool, ArrowRight, AlertCircle } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { useAccount, useReadContract } from 'wagmi'
import { ethers } from 'ethers'
import CollectionFactoryABI from '../contracts/CollectionFactory.json'
import NFTCollectionABI from '../contracts/NFTCollection.json'
import { FACTORY_ADDRESS } from '../utils/marketplaceHelpers'
import { ensureSepoliaNetwork, checkBalance } from '../utils/web3Utils'
import { uploadFileToIPFS, uploadMetadataToIPFS } from '../utils/ipfs'

const CreateNFT = () => {
  const { address } = useAccount()
  const { addToast, updateToast, removeToast } = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('mint') // 'mint' or 'deploy'
  
  const [step, setStep] = useState(1)
  
  const [file, setFile] = useState(null)
  
  // Forms state
  const [collectionForm, setCollectionForm] = useState({ name: '', symbol: '', royalty: '10' })
  const [nftForm, setNftForm] = useState({ name: '', description: '', selectedCollection: '' })
  const [resolvedCollections, setResolvedCollections] = useState([]) // [{address, name, symbol}]
  
  const [status, setStatus] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Fetch User Collections
  const { data: userCollections, refetch: refetchCollections } = useReadContract({
    address: FACTORY_ADDRESS,
    abi: CollectionFactoryABI.abi,
    functionName: 'getCollections',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    }
  })

  // Resolve names/symbols for the addresses
  useEffect(() => {
    async function resolve() {
      if (!userCollections || userCollections.length === 0) return
      
      const provider = new ethers.BrowserProvider(window.ethereum)
      const results = await Promise.all(
        userCollections.map(async (addr) => {
          try {
            const contract = new ethers.Contract(addr, NFTCollectionABI.abi, provider)
            const [name, symbol] = await Promise.all([
              contract.name().catch(() => 'Unknown'),
              contract.symbol().catch(() => 'NFT')
            ])
            return { address: addr, name, symbol }
          } catch (e) {
            return { address: addr, name: 'Unknown', symbol: 'NFT' }
          }
        })
      )
      setResolvedCollections(results)
      
      // Auto-select latest if not set
      if (!nftForm.selectedCollection && results.length > 0) {
        setNftForm(prev => ({ ...prev, selectedCollection: results[results.length-1].address }))
      }
    }
    resolve()
  }, [userCollections])

  const handleDeployCollection = async (e) => {
    if (e) e.preventDefault()
    try {
      setIsLoading(true)
      setStatus('Checking network...')
      const isSepolia = await ensureSepoliaNetwork()
      if (!isSepolia) return setIsLoading(false)

      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      await checkBalance(signer)
      
      const factoryContract = new ethers.Contract(FACTORY_ADDRESS, CollectionFactoryABI.abi, signer)
      const royaltyFee = collectionForm.royalty ? parseInt(collectionForm.royalty) * 100 : 0

      setStatus('Waiting for wallet approval...')
      const tx = await factoryContract.createCollection(
        collectionForm.name, 
        collectionForm.symbol, 
        BigInt(royaltyFee)
      )
      
      setStatus('Confirming deployment...')
      await tx.wait()

      addToast('Brand deployed successfully!', 'success')
      setCollectionForm({ name: '', symbol: '', royalty: '10' })
      refetchCollections()
      setStep(1)
      setActiveTab('mint')
    } catch (error) {
      addToast(`Failed: ${error.message}`, 'error')
    } finally {
      setIsLoading(false)
      setStatus('')
    }
  }

  const handleMintNFT = async (e) => {
    if (e) e.preventDefault()
    let toastId = addToast('Starting minting process...', 'loading', 0)
    try {
      setIsLoading(true)
      setStatus('Uploading image to IPFS...')
      updateToast(toastId, { message: 'Uploading asset...' })

      const imageCID = await uploadFileToIPFS(file)
      
      setStatus('Syncing metadata...')
      updateToast(toastId, { message: 'Syncing metadata...' })
      const metadata = {
        name: nftForm.name,
        description: nftForm.description,
        image: `ipfs://${imageCID}`,
        attributes: []
      }

      const metadataCID = await uploadMetadataToIPFS(metadata)
      const tokenURI = `ipfs://${metadataCID}`

      setStatus('Waiting for wallet...')
      updateToast(toastId, { message: 'Waiting for sign...' })
      
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const nftContract = new ethers.Contract(nftForm.selectedCollection, NFTCollectionABI.abi, signer)
      
      const tx = await nftContract.mintNFT(address, tokenURI)
      
      setStatus('Indexing on-chain...')
      updateToast(toastId, { message: 'Indexing...' })
      await tx.wait()

      updateToast(toastId, { message: 'Masterpiece Minted!', type: 'success' })
      navigate('/profile')
    } catch (error) {
      addToast(`Mint failed: ${error.message}`, 'error')
    } finally {
      setIsLoading(false)
      setStatus('')
    }
  }

  const steps = [
    { id: 1, title: 'Identity', desc: 'Choose your path' },
    { id: 2, title: 'Asset', desc: 'Define your creative' },
    { id: 3, title: 'Verify', desc: 'Final authentication' },
  ]

  const hasCollection = userCollections && userCollections.length > 0

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      {/* Wizard Header */}
      <div className="mb-16 text-center">
        <h1 className="text-5xl font-black tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
           Creation Studio
        </h1>
        <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs">Architecting the future of digital ownership</p>
      </div>

      {/* Progress Indicator */}
      <div className="max-w-3xl mx-auto mb-20 px-4">
        <div className="flex justify-between relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 dark:bg-gray-800 -translate-y-1/2 -z-10"></div>
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-primary-600 -translate-y-1/2 -z-10 transition-all duration-500"
            style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
          ></div>
          
          {steps.map((s) => (
            <div key={s.id} className="flex flex-col items-center">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-all duration-500 border-4 ${
                step >= s.id 
                ? 'bg-primary-600 border-primary-100 dark:border-primary-900 text-white scale-110 shadow-xl shadow-primary-500/20' 
                : 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 text-gray-400'
              }`}>
                {s.id}
              </div>
              <div className="absolute -bottom-10 flex flex-col items-center min-w-[120px]">
                <span className={`text-[10px] font-black uppercase tracking-widest ${step >= s.id ? 'text-primary-600' : 'text-gray-400'}`}>
                   {s.title}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-20">
        <div className="glass-card rounded-[3rem] overflow-hidden min-h-[500px] flex flex-col md:flex-row shadow-3xl">
          {/* Sidebar Preview/Info */}
          <div className="w-full md:w-80 bg-gray-50/50 dark:bg-gray-950/20 p-10 border-b md:border-b-0 md:border-r border-gray-100 dark:border-white/5">
            <h3 className="text-xs font-black uppercase tracking-widest text-primary-500 mb-6">Stage Intelligence</h3>
            <div className="space-y-6">
              <div className="p-5 glass-card !bg-white/50 dark:!bg-black/20 rounded-2xl">
                <p className="text-sm font-bold leading-relaxed opacity-70">
                   {step === 1 && "Start your journey by selecting whether you want to mint a single masterpiece or deploy an entire brand collection."}
                   {step === 2 && (activeTab === 'mint' ? "Upload your high-fidelity asset. We'll secure it on IPFS for eternal preservation." : "Define your collection's core identity and royalty structure.")}
                   {step === 3 && (activeTab === 'mint' ? "Finalize details and execute the on-chain minting protocol." : "Initialize your collection across the decentralized network.")}
                </p>
              </div>
              
              {activeTab === 'mint' && file && (
                <div className="animate-fade-in">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40 block mb-3">Asset Preview</span>
                  <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-gray-800">
                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Actions */}
          <div className="flex-1 p-10 md:p-16 relative">
             {/* STEP 1: MODE SELECT */}
             {step === 1 && (
               <div className="space-y-10 animate-fade-in-right">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black tracking-tight">System Initialization</h2>
                    <p className="text-gray-500 font-medium">Select your creation protocol to continue.</p>
                  </div>
                  
                  <div className="grid gap-6">
                    <button 
                      onClick={() => { setActiveTab('mint'); setStep(2); }}
                      className="group flex items-center p-8 glass-card rounded-[2rem] hover:border-primary-500/50 transition-all text-left"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center text-primary-500 group-hover:bg-primary-500 group-hover:text-white transition-all">
                        <PlusCircle size={32} />
                      </div>
                      <div className="ml-6">
                        <h4 className="text-xl font-black">Mint Single NFT</h4>
                        <p className="text-sm font-bold opacity-50">Authorized asset creation protocol</p>
                      </div>
                      <ArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-all text-primary-500" />
                    </button>

                    <button 
                      onClick={() => { setActiveTab('deploy'); setStep(2); }}
                      className="group flex items-center p-8 glass-card rounded-[2rem] hover:border-purple-500/50 transition-all text-left"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all">
                        <UploadCloud size={32} />
                      </div>
                      <div className="ml-6">
                        <h4 className="text-xl font-black">Deploy Collection</h4>
                        <p className="text-sm font-bold opacity-50">New brand architect protocol</p>
                      </div>
                      <ArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-all text-purple-500" />
                    </button>
                  </div>
               </div>
             )}

             {/* STEP 2: ASSET DEFINITION */}
             {step === 2 && (
               <div className="space-y-10 animate-fade-in-right">
                  <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-black tracking-tight">Identity Definition</h2>
                    <button onClick={() => setStep(1)} className="text-xs font-black uppercase text-gray-400 hover:text-gray-900 transition-colors tracking-widest">&larr; Change Protocol</button>
                  </div>

                  {activeTab === 'mint' ? (
                    <div className="space-y-8">
                      {!hasCollection && (
                        <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 flex items-center gap-4">
                           <AlertCircle size={24} />
                           <p className="text-sm font-black">Aapke pas koi active collection nahi hai. Pehle collection deploy karein.</p>
                        </div>
                      )}
                      
                      <div className="relative group cursor-pointer">
                        <input 
                          type="file" 
                          id="asset-upload" 
                          className="sr-only" 
                          accept="image/*" 
                          onChange={(e) => { if (e.target.files?.length) setFile(e.target.files[0]) }} 
                        />
                        <label 
                          htmlFor="asset-upload"
                          className="flex flex-col items-center justify-center p-12 glass-card rounded-[2rem] border-dashed border-2 border-gray-200 dark:border-gray-800 hover:border-primary-500 transition-all group-hover:bg-primary-500/5"
                        >
                           <ImageIcon size={48} className="text-gray-300 group-hover:text-primary-500 transition-colors mb-4" />
                           <span className="text-sm font-black uppercase tracking-widest text-gray-500">{file ? file.name : "Secure Media Upload"}</span>
                        </label>
                      </div>

                      <div className="space-y-6">
                         <div className="relative">
                            <label className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2 block">Asset Name</label>
                            <input type="text" className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 rounded-2xl px-6 py-4 font-bold focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="Enter name..." value={nftForm.name} onChange={e => setNftForm({...nftForm, name: e.target.value})} />
                         </div>
                      </div>

                      <button 
                        disabled={!file || !nftForm.name || !hasCollection}
                        onClick={() => setStep(3)}
                        className="w-full premium-button py-5 rounded-2xl text-white font-black shadow-xl disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Authenticate Metadata &rarr;
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-8">
                       <div className="space-y-6">
                          <div className="relative">
                              <label className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2 block">Brand Name</label>
                              <input type="text" className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 rounded-2xl px-6 py-4 font-bold focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="e.g. Genesis Vault" value={collectionForm.name} onChange={e => setCollectionForm({...collectionForm, name: e.target.value})} />
                          </div>
                          <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2 block">Symbol</label>
                                <input type="text" className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 rounded-2xl px-6 py-4 font-bold text-center uppercase focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="GNS" value={collectionForm.symbol} onChange={e => setCollectionForm({...collectionForm, symbol: e.target.value.toUpperCase()})} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-2 block">Royalty %</label>
                                <input type="number" className="w-full bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 rounded-2xl px-6 py-4 font-bold text-center focus:ring-2 focus:ring-primary-500 outline-none transition-all" value={collectionForm.royalty} onChange={e => setCollectionForm({...collectionForm, royalty: e.target.value})} />
                            </div>
                          </div>
                       </div>
                       <button 
                        disabled={!collectionForm.name || !collectionForm.symbol}
                        onClick={() => setStep(3)}
                        className="w-full premium-button py-5 rounded-2xl text-white font-black shadow-xl"
                      >
                        Review Brand Deployment &rarr;
                      </button>
                    </div>
                  )}
               </div>
             )}

             {/* STEP 3: FINAL VERIFICATION */}
             {step === 3 && (
               <div className="space-y-10 animate-fade-in-right">
                  <div className="flex justify-between items-center">
                    <h2 className="text-3xl font-black tracking-tight">Final Authentication</h2>
                    <button onClick={() => setStep(2)} className="text-xs font-black uppercase text-gray-400 hover:text-gray-900 transition-colors tracking-widest">&larr; Back to Design</button>
                  </div>

                  {activeTab === 'mint' ? (
                    <div className="space-y-8">
                       <div className="glass-card p-8 rounded-[2rem] space-y-6">
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-4">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Target Collection</span>
                             <select 
                               className="bg-transparent font-black text-sm text-primary-500 outline-none text-right cursor-pointer"
                               value={nftForm.selectedCollection}
                               onChange={e => setNftForm({...nftForm, selectedCollection: e.target.value})}
                             >
                               {resolvedCollections.map(c => <option key={c.address} value={c.address}>{c.name}</option>)}
                             </select>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-4">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Description</span>
                             <span className="text-sm font-bold max-w-[150px] truncate">{nftForm.description || "No description"}</span>
                          </div>
                          <div className="flex justify-between items-center">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Blockchain</span>
                             <span className="text-sm font-black text-green-500">Sepolia (L2)</span>
                          </div>
                       </div>

                       {status && <div className="p-6 glass-card rounded-2xl text-center font-black animate-pulse-slow text-primary-500 text-sm">{status}</div>}

                       <button 
                        onClick={handleMintNFT}
                        disabled={isLoading}
                        className="w-full premium-button py-5 rounded-2xl text-white font-black shadow-2xl flex items-center justify-center gap-4"
                      >
                        {isLoading && <Loader2 className="animate-spin" />}
                        {isLoading ? "EXECUTING PROTOCOL..." : "CONFIRM & MINT NOW"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-8">
                        <div className="glass-card p-8 rounded-[2rem] space-y-6">
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-4">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Collection Identity</span>
                             <span className="text-sm font-black">{collectionForm.name}</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-4">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Brand Symbol</span>
                             <span className="text-sm font-black uppercase">{collectionForm.symbol}</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-white/5 pb-4">
                             <span className="text-xs font-black uppercase tracking-widest opacity-40">Perpetual Royalty</span>
                             <span className="text-sm font-black">{collectionForm.royalty}%</span>
                          </div>
                       </div>

                       {status && <div className="p-6 glass-card rounded-2xl text-center font-black animate-pulse-slow text-primary-500 text-sm">{status}</div>}

                       <button 
                        onClick={handleDeployCollection}
                        disabled={isLoading}
                        className="w-full premium-button py-5 rounded-2xl text-white font-black shadow-2xl flex items-center justify-center gap-4"
                      >
                        {isLoading && <Loader2 className="animate-spin" />}
                        {isLoading ? "DEPLOYING TO BLOCKCHAIN..." : "INITIALIZE BRAND"}
                      </button>
                    </div>
                  )}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateNFT
