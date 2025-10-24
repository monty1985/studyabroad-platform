import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStreamingChat } from '../hooks/useStreamingChat'
import { useConversations } from '../hooks/useConversations'
import ConversationSidebar from '../components/chat/ConversationSidebar'
import ReactMarkdown from 'react-markdown'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function ChatPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [streamingContent, setStreamingContent] = useState('')
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [isFirstMessage, setIsFirstMessage] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Conversation management
  const {
    conversations,
    currentConversation,
    isLoading: conversationsLoading,
    loadConversation,
    deleteConversation,
    updateConversationTitle,
    startNewConversation,
    refresh: refreshConversations
  } = useConversations()

  const { sendMessage, isStreaming } = useStreamingChat({
    onToken: (token) => {
      setStreamingContent(token)
    },
    onComplete: (fullMessage) => {
      // Add complete AI message to history
      setMessages(prev => [...prev, { role: 'assistant', content: fullMessage }])
      setStreamingContent('')
      // After first response, it's no longer the first message
      setIsFirstMessage(false)
      // Refresh conversations to update message count
      refreshConversations()
    },
    onError: (error) => {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error}` }])
      setStreamingContent('')
    },
    onConversationCreated: (conversationId) => {
      // Refresh conversations when a new one is created
      refreshConversations()
    }
  })

  // Load messages from current conversation when it changes
  useEffect(() => {
    if (currentConversation) {
      const loadedMessages = currentConversation.messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }))
      setMessages(loadedMessages)
      // If conversation has messages, it's not the first message
      setIsFirstMessage(loadedMessages.length === 0)
    } else {
      setMessages([])
      // New conversation, so it will be first message
      setIsFirstMessage(true)
    }
  }, [currentConversation])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return

    const userMessage = input.trim()
    setInput('')

    // Add user message to history (for immediate UI update)
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])

    // Send to agent with conversation_id (if exists)
    await sendMessage(userMessage, currentConversation?.id)
  }

  const handleSelectConversation = async (id: string) => {
    await loadConversation(id)
  }

  const handleNewConversation = () => {
    startNewConversation()
  }

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id)
  }

  const handleRenameConversation = async (id: string, title: string) => {
    await updateConversationTitle(id, title)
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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo & Mobile Menu */}
            <div className="flex items-center gap-3">
              {/* Hamburger Menu for Mobile */}
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Open menu"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <button onClick={() => navigate('/dashboard')} className="text-2xl font-bold hover:opacity-80">
                Study<span className="text-[#FBC02D]">Abroad</span>.com
              </button>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-gray-900 px-4 py-2"
              >
                Dashboard
              </button>
              <span className="text-gray-700 text-sm">Hi, {user?.name}</span>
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

      {/* Sidebar + Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Conversation Sidebar */}
        <ConversationSidebar
          conversations={conversations}
          currentConversationId={currentConversation?.id || null}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          isLoading={conversationsLoading}
          isMobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        {/* Chat Title */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Chat with Maya</h1>
          <p className="text-gray-600">Your AI study abroad counselor. Ask me anything!</p>
        </div>

        {/* Messages Container */}
        <div className="flex-1 bg-white rounded-xl shadow-sm p-6 mb-4 overflow-y-auto">
          {messages.length === 0 && !streamingContent && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-[#1A237E] to-[#3949AB] rounded-full flex items-center justify-center mb-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Hi! I'm Maya 👋</h3>
              <p className="text-gray-600 mb-6 max-w-md">
                Your AI study abroad counselor. I can help you with university selection, visa process, test preparation, scholarships, and more!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
                <button
                  onClick={() => setInput("Which universities should I target for MS in Computer Science?")}
                  className="p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  Which universities should I target?
                </button>
                <button
                  onClick={() => setInput("What is the F-1 visa process?")}
                  className="p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  What is the F-1 visa process?
                </button>
                <button
                  onClick={() => setInput("How should I prepare for the GRE?")}
                  className="p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  How should I prepare for the GRE?
                </button>
                <button
                  onClick={() => setInput("Tell me about scholarships for Indian students")}
                  className="p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  Tell me about scholarships
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white'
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
            ))}

            {/* Streaming Message */}
            {streamingContent && (
              <div className="flex justify-start">
                <div className="max-w-[80%] px-4 py-3 rounded-lg bg-gray-100 text-gray-900">
                  <div className="prose prose-sm prose-gray max-w-none">
                    <ReactMarkdown>{streamingContent}</ReactMarkdown>
                  </div>
                  <span className="inline-block w-2 h-4 bg-gray-900 ml-1 animate-pulse"></span>
                </div>
              </div>
            )}

            {/* Thinking Indicator */}
            {isStreaming && !streamingContent && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-lg bg-gray-100">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-[#1A237E] rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-[#3949AB] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-[#5E35B1] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-gray-600 text-sm">
                      {isFirstMessage ? 'Maya is getting ready...' : 'Maya is thinking...'}
                    </span>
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
              placeholder="Type your question here..."
              rows={2}
              disabled={isStreaming}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1A237E] focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
              className="px-6 py-3 bg-gradient-to-r from-[#1A237E] to-[#3949AB] hover:shadow-lg text-white rounded-lg font-medium transition-all disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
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
          </div>
        </div>
          </div>
        </main>
      </div>
    </div>
  )
}
