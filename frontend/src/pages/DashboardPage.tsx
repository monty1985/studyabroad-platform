/**
 * HomePage - Adaptive experience based on user state
 * State 1: Landing (New users)
 * State 2: Resume Journey (Partial completion)
 * State 3: Workspace (Completed onboarding)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { useIntakeStore } from '../features/intake/store/intakeStore';
import { ExploreSpace } from '../components/explore/ExploreSpace';
import {
  Sparkles,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Target,
  MessageSquare,
  LogOut,
  Home,
  CheckSquare,
  FileText,
  Compass,
  Settings,
  Bell,
  Search,
} from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { session, loadSession } = useIntakeStore();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showExploreSpace, setShowExploreSpace] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const profileData = await profileService.getProfile();
      setProfile(profileData);

      // Try to load intake session
      const storedSession = localStorage.getItem('intake-wizard-storage');
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        if (parsed?.state?.session?.id) {
          try {
            await loadSession(parsed.state.session.id);
          } catch (error) {
            console.log('Could not load session:', error);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCompletionPercentage = () => {
    if (session?.stage_pointer) {
      return Math.round((session.stage_pointer / 10) * 100);
    }
    return profile?.profile_completion_percentage || 0;
  };

  const completionPercentage = getCompletionPercentage();
  const hasStartedJourney = session || completionPercentage > 0;
  const hasCompletedJourney = completionPercentage >= 100 || session?.completed_at;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E3F2FD] via-white to-[#F5F5F5] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1A237E] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your journey...</p>
        </div>
      </div>
    );
  }

  // STATE 1: LANDING PAGE (New Users)
  if (!hasStartedJourney) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E3F2FD] via-white to-[#F5F5F5]">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-[#1A237E]">
                Study<span className="text-[#FBC02D]">Abroad</span>.com
              </h1>
              <div className="flex items-center gap-4">
                <button className="text-gray-600 hover:text-gray-900 text-sm">Help</button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">Hi, {user?.name?.split(' ')[0]}</span>
                  <button onClick={logout} className="text-gray-600 hover:text-gray-900">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 bg-[#FBC02D]/10 text-[#1A237E] px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-[#FBC02D]" />
              <span className="text-sm font-medium">Your Personalized Study Abroad Guide</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1A237E] mb-6 leading-tight">
              Plan, Apply, and Achieve<br />
              Your Global Education Dream
              <span className="text-[#FBC02D]"> — Step by Step</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 mb-8 md:mb-12 max-w-3xl mx-auto">
              We guide you from choosing your country to your visa approval — all in one place.
              Get personalized recommendations, track your progress, and never miss a deadline.
            </p>

            <button
              onClick={() => navigate('/intake')}
              className="group px-8 py-4 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-xl font-semibold text-lg hover:shadow-xl transition-all inline-flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              Start My Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Value Props */}
          <div className="grid md:grid-cols-3 gap-6 md:gap-8 mt-12 md:mt-20">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-[#1A237E]" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Personalized Guidance</h3>
              <p className="text-gray-600">
                Get custom recommendations based on your academic background, budget, and goals.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Track Your Progress</h3>
              <p className="text-gray-600">
                Stay on top of applications, documents, and deadlines with our smart task manager.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Expert Support</h3>
              <p className="text-gray-600">
                Get instant answers and guidance from our knowledge base and counselors.
              </p>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 md:mt-16 text-center">
            <p className="text-sm text-gray-500 mb-4">Trusted by thousands of students worldwide</p>
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm">Secure & Private</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm">Verified Partners</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-sm">Expert Guidance</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STATE 2: RESUME JOURNEY (Partial Completion)
  if (!hasCompletedJourney && hasStartedJourney) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E3F2FD] via-white to-[#F5F5F5]">
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-[#1A237E]">
                Study<span className="text-[#FBC02D]">Abroad</span>.com
              </h1>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-700">Hi, {user?.name?.split(' ')[0]}</span>
                <button onClick={logout} className="text-gray-600 hover:text-gray-900">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <div className="mb-8">
              {/* Progress Circle */}
              <div className="relative w-32 h-32 mx-auto mb-6">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#E3F2FD"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#1A237E"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - completionPercentage / 100)}`}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-[#1A237E]">{completionPercentage}%</span>
                </div>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                Welcome back, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p className="text-lg text-gray-600">
                You're {completionPercentage}% through your journey. Let's continue where you left off!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/intake')}
                className="px-8 py-4 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-xl font-semibold hover:shadow-xl transition-all inline-flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                Continue My Journey
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Your progress is automatically saved. You can pause and resume anytime.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STATE 3: WORKSPACE (Completed Journey)
  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Workspace Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 h-16">
          <div className="flex items-center gap-4 flex-1">
            <h1 className="text-xl font-bold text-[#1A237E] hidden md:block">
              Study<span className="text-[#FBC02D]">Abroad</span>
            </h1>
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search universities, deadlines, scholarships..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1A237E] focus:border-transparent"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#1A237E] text-white rounded-full flex items-center justify-center font-semibold text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <button onClick={logout} className="text-gray-600 hover:text-gray-900 hidden md:block">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] sticky top-16">
          <nav className="flex-1 p-4 space-y-1">
            {[
              { icon: Home, label: 'Home', path: '/dashboard', active: true },
              { icon: Target, label: 'Journey', path: '/journey', active: false },
              { icon: CheckSquare, label: 'Tasks', path: '/tasks', active: false },
              { icon: FileText, label: 'Documents', path: '/documents', active: false },
              { icon: Compass, label: 'Explore Space', path: '/explore', active: false },
              { icon: Settings, label: 'Settings', path: '/settings', active: false },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  item.active
                    ? 'bg-[#1A237E] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6">
          {/* Welcome Section */}
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-gray-600">Here's an overview of your study abroad journey</p>
          </div>

          {/* Progress Widget - Elegant Design */}
          <div className="bg-white rounded-3xl p-8 md:p-10 mb-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Progress Circle */}
              <div className="relative">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle
                      cx="64" cy="64" r="56"
                      stroke="#F5F5F5"
                      strokeWidth="10"
                      fill="none"
                    />
                    <circle
                      cx="64" cy="64" r="56"
                      stroke="url(#progressGradient)"
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - completionPercentage / 100)}`}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1A237E" />
                        <stop offset="100%" stopColor="#3949AB" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-[#1A237E]">{completionPercentage}%</div>
                      <div className="text-xs text-gray-500 mt-1">Complete</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium mb-3">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile Completed
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Your Journey Progress
                </h3>
                <p className="text-gray-600 mb-5 leading-relaxed">
                  Great progress! You've completed your profile. Ready to explore universities that match your aspirations?
                </p>
                <button
                  onClick={() => navigate('/explore')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A237E] text-white rounded-xl font-semibold hover:bg-[#3949AB] transition-all hover:shadow-lg group"
                >
                  <Compass className="w-5 h-5" />
                  Explore Universities
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-[#1A237E]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Universities Shortlisted</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckSquare className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Applications Submitted</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                  <p className="text-sm text-gray-600">Documents Uploaded</p>
                </div>
              </div>
            </div>
          </div>

          {/* Chat With Maya - Elegant Design */}
          <div className="mt-6 bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              {/* Content - Left Side */}
              <div className="flex-1 text-center lg:text-left order-2 lg:order-1">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-xs font-medium mb-3">
                  <Sparkles className="w-3 h-3" />
                  AI-Powered Counselor
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                  Chat with Maya
                </h2>
                <p className="text-gray-600 mb-4 leading-relaxed max-w-2xl">
                  Your personal AI study abroad counselor, available 24/7. Get expert guidance on universities, applications, visas, and scholarships.
                </p>

                {/* Feature Pills */}
                <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Instant Answers
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Expert Knowledge
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    Always Available
                  </div>
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => navigate('/chat')}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-xl font-semibold hover:shadow-xl transition-all group"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Start Conversation</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Maya's Image - Right Side */}
              <div className="flex-shrink-0 order-1 lg:order-2">
                <div className="relative">
                  <div className="w-48 h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-3xl overflow-hidden shadow-2xl border-4 border-white ring-4 ring-purple-100">
                    <img
                      src="/maya-counselor.jpg"
                      alt="Maya - AI Counselor"
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        // Fallback to icon if image not found
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <div className="hidden w-full h-full bg-gradient-to-br from-[#1A237E] to-[#3949AB] items-center justify-center">
                      <MessageSquare className="w-16 h-16 text-white" />
                    </div>
                  </div>
                  <div className="absolute -bottom-3 -right-3 px-4 py-2 bg-green-500 text-white text-sm font-bold rounded-full flex items-center gap-2 border-4 border-white shadow-xl">
                    <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                    Available Now
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Cards - Refined */}
            <div className="mt-8 pt-8 border-t border-gray-100">
              <p className="text-sm font-medium text-gray-500 mb-4">Popular topics</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => navigate('/chat')}
                  className="group p-4 bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 hover:border-blue-200 hover:shadow-md transition-all text-left"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Target className="w-5 h-5 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">University Match</h4>
                  <p className="text-sm text-gray-600">Find programs that fit your profile</p>
                </button>

                <button
                  onClick={() => navigate('/chat')}
                  className="group p-4 bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 hover:border-purple-200 hover:shadow-md transition-all text-left"
                >
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5 text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Application Tips</h4>
                  <p className="text-sm text-gray-600">Essays, docs, and deadlines</p>
                </button>

                <button
                  onClick={() => navigate('/chat')}
                  className="group p-4 bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-100 hover:border-green-200 hover:shadow-md transition-all text-left"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Sparkles className="w-5 h-5 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Scholarships</h4>
                  <p className="text-sm text-gray-600">Discover funding opportunities</p>
                </button>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Next Steps</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-[#FBC02D] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Explore universities</p>
                  <p className="text-sm text-gray-600">Browse programs that match your profile</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-700">Upload documents</p>
                  <p className="text-sm text-gray-600">Organize your transcripts, LORs, and SOP</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-700">Start applications</p>
                  <p className="text-sm text-gray-600">Begin applying to your shortlisted universities</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Floating Explore Space Button */}
      <button
        onClick={() => setShowExploreSpace(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group z-30"
      >
        <Sparkles className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </button>

      {/* Explore Space Panel */}
      <ExploreSpace isOpen={showExploreSpace} onClose={() => setShowExploreSpace(false)} />
    </div>
  );
}
