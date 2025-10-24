import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ReactMarkdown from 'react-markdown'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function OnboardingChatPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [streamingContent, setStreamingContent] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [onboardingComplete, setOnboardingComplete] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  // REMOVED: Auto-send initial greeting - let user start manually
  // useEffect(() => {
  //   if (messages.length === 0) {
  //     handleSend("Hi", true) // Auto-send initial message
  //   }
  // }, [])

  const handleSend = async (messageText?: string, isAutoMessage: boolean = false) => {
    const textToSend = messageText || input.trim()
    if (!textToSend || isStreaming) return

    if (!isAutoMessage) {
      setInput('')
      // Add user message to history (for immediate UI update)
      setMessages(prev => [...prev, { role: 'user', content: textToSend }])
    }

    setIsStreaming(true)
    setStreamingContent('')

    try {
      const response = await fetch(`${API_BASE_URL}/onboarding/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          message: textToSend
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader available')

      let fullMessage = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6))

              if (data.type === 'token') {
                setStreamingContent(data.content)
                fullMessage = data.content
              } else if (data.type === 'end') {
                // Complete message received
                setMessages(prev => [...prev, { role: 'assistant', content: fullMessage }])
                setStreamingContent('')
                setIsStreaming(false)

                // Check if agent is asking for confirmation (indicates completion)
                if (fullMessage.toLowerCase().includes('should i save this profile') ||
                    fullMessage.toLowerCase().includes('is this all correct')) {
                  setOnboardingComplete(true)
                }
              } else if (data.type === 'error') {
                throw new Error(data.content)
              }
            } catch (e) {
              // Ignore JSON parse errors for non-JSON lines
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      }])
      setStreamingContent('')
      setIsStreaming(false)
    }
  }

  const handleSaveProfile = async () => {
    setIsSaving(true)
    try {
      const token = localStorage.getItem('access_token')
      const response = await axios.post(
        `${API_BASE_URL}/onboarding/save-profile`,
        { confirm: true },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      if (response.data) {
        alert('Profile saved successfully! Redirecting to dashboard...')
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Failed to save profile. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSkipOnboarding = () => {
    if (confirm('Are you sure you want to skip onboarding? You can complete your profile later from the dashboard.')) {
      navigate('/dashboard')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/dashboard')} className="text-2xl font-bold hover:opacity-80">
              Study<span className="text-[#FF8C42]">Abroad</span>.com
            </button>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <span className="text-gray-700 text-sm">Hi, {user?.name}</span>
              <button
                onClick={handleSkipOnboarding}
                className="text-gray-600 hover:text-gray-900 px-4 py-2 text-sm"
              >
                Skip for now
              </button>
              <button
                onClick={handleLogout}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
          {/* Chat Title */}
          <div className="mb-4 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Study Abroad Journey!</h1>
            <p className="text-gray-600 text-lg">
              Meet <span className="font-semibold text-[#FF8C42]">Maya</span>, your AI onboarding assistant
            </p>
            <p className="text-sm text-gray-500 mt-1">
              I'll ask you a few questions to build your profile. Feel free to skip anything you're not comfortable sharing!
            </p>
          </div>

          {/* Progress Indicator (simple) */}
          <div className="mb-4 bg-white rounded-lg shadow-sm p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">In Progress</span>
              </div>
              {onboardingComplete && (
                <span className="text-sm text-green-600 font-medium">✓ Ready to save!</span>
              )}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 bg-white rounded-xl shadow-sm p-6 mb-4 overflow-y-auto">
            {/* Messages */}
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="flex items-start gap-2 max-w-[80%]">
                    {message.role === 'assistant' && (
                      <div className="w-8 h-8 bg-[#FF8C42] rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">M</span>
                      </div>
                    )}
                    <div
                      className={`px-4 py-3 rounded-lg ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      {message.role === 'assistant' ? (
                        <div className="prose prose-sm prose-gray max-w-none">
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Streaming Message */}
              {streamingContent && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-2 max-w-[80%]">
                    <div className="w-8 h-8 bg-[#FF8C42] rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold">M</span>
                    </div>
                    <div className="px-4 py-3 rounded-lg bg-gray-100 text-gray-900">
                      <div className="prose prose-sm prose-gray max-w-none">
                        <ReactMarkdown>{streamingContent}</ReactMarkdown>
                      </div>
                      <span className="inline-block w-2 h-4 bg-gray-900 ml-1 animate-pulse"></span>
                    </div>
                  </div>
                </div>
              )}

              {/* Thinking Indicator */}
              {isStreaming && !streamingContent && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 bg-[#FF8C42] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">M</span>
                    </div>
                    <div className="px-4 py-3 rounded-lg bg-gray-100">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-[#FF8C42] rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-[#FF8C42] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-[#FF8C42] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-gray-600 text-sm">Maya is typing...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your answer here..."
                rows={2}
                disabled={isStreaming}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
              />

              {onboardingComplete ? (
                <button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      Save Profile
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isStreaming}
                  className="px-6 py-3 bg-[#FF8C42] hover:bg-[#FF7B2E] text-white rounded-lg font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isStreaming ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending
                    </>
                  ) : (
                    <>
                      Send
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </>
                  )}
                </button>
              )}
            </div>

            {onboardingComplete && (
              <p className="text-sm text-green-600 mt-2 text-center">
                ✓ Onboarding complete! Review the summary above and click "Save Profile" when ready.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
