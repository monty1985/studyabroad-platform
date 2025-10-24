import { useState } from 'react'
import LoginCard from '../components/landing/LoginCard'
import Hero from '../components/landing/Hero'

export default function LandingPage() {
  const [showSignUp, setShowSignUp] = useState(false)

  const handleSignUpClick = () => {
    setShowSignUp(true)
    // TODO: Navigate to sign up page or show modal
    console.log('Navigate to sign up')
  }

  const handleGetStartedClick = () => {
    // TODO: Navigate to registration
    console.log('Get started clicked')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Dark Navy with Login */}
      <div style={{ backgroundColor: '#2C3E50' }} className="flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-lg">
          {/* Logo */}
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-white">
              Study<span style={{ color: '#FF8C42' }}>Abroad</span>.com
            </h1>
            <p className="text-white/60 italic mt-2">Where Dreams Become Reality</p>
          </div>

          {/* Login Card */}
          <LoginCard onSignUpClick={handleSignUpClick} />
        </div>
      </div>

      {/* Right Panel - Cream/Beige with Hero */}
      <div style={{ backgroundColor: '#F5F2ED' }} className="flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-3xl">
          <Hero onGetStartedClick={handleGetStartedClick} />
        </div>
      </div>
    </div>
  )
}
