import { Target, Flag, Globe } from 'lucide-react'

interface HeroProps {
  onGetStartedClick: () => void
}

export default function Hero({ onGetStartedClick }: HeroProps) {
  return (
    <div className="space-y-12">
      {/* Trust Badge */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        <p className="text-sm font-medium" style={{ color: '#6B7280' }}>
          Trusted by 15,000+ Students
        </p>
      </div>

      {/* Headline */}
      <div>
        <h1 className="text-5xl md:text-6xl font-bold font-heading leading-tight mb-6" style={{ color: '#1F2937' }}>
          Your Journey to<br />
          <span style={{ color: '#FF8C42' }}>Global Excellence</span>
        </h1>
        <p className="text-xl leading-relaxed max-w-2xl" style={{ color: '#6B7280' }}>
          Empowering Indian students with AI-driven guidance, expert consultants,
          and seamless documentation to unlock world-class education in USA,
          Canada, and beyond.
        </p>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-6 h-6 text-red-500" />
          </div>
          <h3 className="font-semibold text-lg mb-2">AI Career Guidance</h3>
          <p className="text-sm" style={{ color: '#6B7280' }}>
            Personalized recommendations
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
            <Flag className="w-6 h-6 text-blue-500" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Smart Documentation</h3>
          <p className="text-sm" style={{ color: '#6B7280' }}>
            Automated application process
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mb-4">
            <Globe className="w-6 h-6 text-green-500" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Global Network</h3>
          <p className="text-sm" style={{ color: '#6B7280' }}>
            200+ partner universities
          </p>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onGetStartedClick}
          className="btn-primary text-lg px-8 py-4"
        >
          Begin Your Journey
        </button>
        <button className="btn-secondary text-lg px-8 py-4">
          Explore Programs
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-8 pt-8 border-t border-gray-200">
        <div>
          <div className="text-4xl font-bold mb-1" style={{ color: '#FF8C42' }}>15K+</div>
          <div className="text-sm uppercase tracking-wide" style={{ color: '#6B7280' }}>
            Students Placed
          </div>
        </div>
        <div>
          <div className="text-4xl font-bold mb-1" style={{ color: '#FF8C42' }}>200+</div>
          <div className="text-sm uppercase tracking-wide" style={{ color: '#6B7280' }}>
            Universities
          </div>
        </div>
        <div>
          <div className="text-4xl font-bold mb-1" style={{ color: '#FF8C42' }}>95%</div>
          <div className="text-sm uppercase tracking-wide" style={{ color: '#6B7280' }}>
            Success Rate
          </div>
        </div>
      </div>
    </div>
  )
}
