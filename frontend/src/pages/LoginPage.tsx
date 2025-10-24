import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, register } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSignupMode, setIsSignupMode] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await register(email, password, name, phone || undefined)
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Signup failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Left Panel - Dark Navy */}
      <div className="bg-[#2C3E50] flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Study<span className="text-[#FF8C42]">Abroad</span>.com
            </h1>
            <p className="text-white/60 italic">Where Dreams Become Reality</p>
          </div>

          {/* Login Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {isSignupMode ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-white/70 mb-6">
              {isSignupMode
                ? 'Start your journey to global education'
                : 'Continue your journey to global education'}
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
                <p className="text-red-300 text-sm">⚠ {error}</p>
              </div>
            )}

            <form onSubmit={isSignupMode ? handleSignup : handleLogin} className="mb-6">
              {isSignupMode && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3 mb-4 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              )}
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 mb-4 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
              />
              {isSignupMode && (
                <input
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 mb-4 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
                />
              )}
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 mb-4 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#FF8C42] hover:bg-[#FF7B2E] text-white py-3 px-6 rounded-lg font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? isSignupMode
                    ? 'Creating account...'
                    : 'Signing in...'
                  : isSignupMode
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
            </form>

            <div className="text-center my-6">
              <span className="text-white/50">OR</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="px-4 py-3 bg-white/10 hover:bg-white/20 border-none rounded-lg text-white cursor-pointer transition-colors">
                Google
              </button>
              <button className="px-4 py-3 bg-white/10 hover:bg-white/20 border-none rounded-lg text-white cursor-pointer transition-colors">
                Microsoft
              </button>
            </div>

            <p className="text-center text-white/70 mt-6">
              {isSignupMode ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => {
                  setIsSignupMode(!isSignupMode)
                  setError('')
                }}
                className="text-[#FF8C42] font-medium underline bg-transparent border-none cursor-pointer"
              >
                {isSignupMode ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Cream */}
      <div className="bg-[#F5F2ED] hidden md:flex items-center justify-center p-12">
        <div className="w-full max-w-2xl">
          {/* Trust Badge */}
          <div className="flex items-center gap-2 mb-12">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <p className="text-gray-600 text-sm font-medium">Trusted by 15,000+ Students</p>
          </div>

          {/* Headline */}
          <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Your Journey to<br />
            <span className="text-[#FF8C42]">Global Excellence</span>
          </h1>

          <p className="text-xl text-gray-600 leading-relaxed mb-12">
            Empowering Indian students with AI-driven guidance, expert consultants,
            and seamless documentation to unlock world-class education in USA,
            Canada, and beyond.
          </p>

          {/* Features */}
          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-red-100 rounded-lg mb-4"></div>
              <h3 className="font-semibold text-lg mb-2">AI Career Guidance</h3>
              <p className="text-gray-600 text-sm">Personalized recommendations</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg mb-4"></div>
              <h3 className="font-semibold text-lg mb-2">Smart Documentation</h3>
              <p className="text-gray-600 text-sm">Automated application process</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-green-100 rounded-lg mb-4"></div>
              <h3 className="font-semibold text-lg mb-2">Global Network</h3>
              <p className="text-gray-600 text-sm">200+ partner universities</p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex gap-4">
            <button className="bg-[#FF8C42] hover:bg-[#FF7B2E] text-white px-8 py-4 rounded-lg font-medium text-lg transition-colors">
              Begin Your Journey
            </button>
            <button className="bg-white hover:bg-gray-50 text-[#2C3E50] px-8 py-4 rounded-lg font-medium border border-gray-300 text-lg transition-colors">
              Explore Programs
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
