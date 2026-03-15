import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount, useConnect, useDisconnect, useBalance, useChainId } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { Sun, Moon, Wallet, Diamond, ShieldCheck, AlertCircle } from 'lucide-react'
import { SEPOLIA_CHAIN_ID_DECIMAL } from '../utils/web3Utils'

const Navbar = ({ darkMode, toggleDarkMode }) => {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const chainId = useChainId()
  const { data: balance } = useBalance({
    address: address,
  })
  const location = useLocation()

  const isSepolia = chainId === SEPOLIA_CHAIN_ID_DECIMAL

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Explore', path: '/explore' },
    { name: 'Create', path: '/create' },
    { name: 'Profile', path: '/profile' },
  ]

  const truncateAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <nav className="fixed w-full z-50 top-0 glass-card !border-x-0 !border-t-0 !rounded-none transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="bg-primary-600 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-primary-500/20">
                <Diamond size={24} className="text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-2xl tracking-tighter text-gray-900 dark:text-white leading-none">OpusSea</span>
                <span className="text-[10px] font-bold text-primary-500 uppercase tracking-widest mt-0.5">Premium Marketplace</span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`group relative py-2 text-sm font-bold transition-all ${
                  location.pathname === link.path
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                {link.name}
                {location.pathname === link.path && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-full animate-fade-in" />
                )}
                {location.pathname !== link.path && (
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-500/50 rounded-full transition-all duration-300 group-hover:w-full" />
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-5">
            {isConnected && (
              <div className={`hidden lg:flex items-center space-x-2 px-4 py-2 rounded-2xl text-[11px] font-black border transition-all ${
                isSepolia 
                ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                : 'bg-red-500/10 text-red-500 border-red-500/20 animate-pulse'
              }`}>
                {isSepolia ? <ShieldCheck size={14} /> : <AlertCircle size={14} />}
                <span className="uppercase tracking-wider">{isSepolia ? 'Sepolia Online' : 'Wrong Network'}</span>
              </div>
            )}
            
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-2xl bg-gray-100 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:scale-110 transition-all border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isConnected ? (
              <button
                onClick={() => disconnect()}
                className="premium-button flex items-center space-x-2 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-primary-500/20"
              >
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span>{truncateAddress(address)}</span>
              </button>
            ) : (
              <button
                onClick={() => connect({ connector: injected() })}
                className="premium-button flex items-center space-x-2 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-primary-500/20"
              >
                <Wallet size={18} />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
