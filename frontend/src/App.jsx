import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import { ToastProvider } from './context/ToastContext'
import Home from './pages/Home'
import Explore from './pages/Explore'
import CreateNFT from './pages/CreateNFT'
import Profile from './pages/Profile'
import NFTDetail from './pages/NFTDetail'
import SellNFT from './pages/SellNFT'

function App() {
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const toggleDarkMode = () => setDarkMode(!darkMode)

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
        <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/create" element={<CreateNFT />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/nft/:collectionAddress/:tokenId" element={<NFTDetail />} />
            <Route path="/sell" element={<SellNFT />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  )
}

export default App
