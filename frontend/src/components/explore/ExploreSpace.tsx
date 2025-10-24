/**
 * Explore Space - Unified discovery and interaction hub
 * Replaces "AI Counselor" branding with natural exploration interface
 */

import { useState } from 'react';
import { X, Search, Send, Sparkles, BookOpen, DollarSign, GraduationCap, FileText, MessageSquare } from 'lucide-react';

interface ExploreSpaceProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTED_TOPICS = [
  { icon: GraduationCap, label: 'Universities for Computer Science', query: 'What are the best universities for Computer Science?' },
  { icon: DollarSign, label: 'Scholarship Opportunities', query: 'Show me scholarship opportunities I qualify for' },
  { icon: FileText, label: 'Visa Requirements', query: 'What are the visa requirements for studying in the USA?' },
  { icon: BookOpen, label: 'Application Timeline', query: 'When should I start my applications for Fall 2025?' },
];

const SAMPLE_CONVERSATIONS = [
  { id: 1, title: 'UK Universities for Masters', preview: 'Looking at universities in the UK...', timestamp: '2h ago' },
  { id: 2, title: 'Scholarship Search', preview: 'Merit-based scholarships for...', timestamp: '1d ago' },
];

export function ExploreSpace({ isOpen, onClose }: ExploreSpaceProps) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setMessages([...messages, { role: 'user', content: query }]);
    setQuery('');

    // Simulate response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "I'm here to help you explore your study abroad options! Let me find some information for you...",
        },
      ]);
    }, 500);
  };

  const handleTopicClick = (topic: typeof SUGGESTED_TOPICS[0]) => {
    setQuery(topic.query);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[480px] bg-white shadow-2xl z-50 flex flex-col animate-slideIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Explore Space</h2>
              <p className="text-sm text-white/80">Your study abroad assistant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {messages.length === 0 ? (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
                  placeholder="Ask anything about your study abroad journey..."
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A237E] focus:border-transparent"
                />
              </div>

              {/* Suggested Topics */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Suggested Topics</h3>
                <div className="grid grid-cols-2 gap-3">
                  {SUGGESTED_TOPICS.map((topic) => (
                    <button
                      key={topic.label}
                      onClick={() => handleTopicClick(topic)}
                      className="flex flex-col items-start gap-2 p-4 bg-gradient-to-br from-[#E3F2FD] to-white border border-gray-200 rounded-xl hover:shadow-md transition-all text-left group"
                    >
                      <div className="w-8 h-8 bg-[#1A237E] rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <topic.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{topic.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Conversations */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Conversations</h3>
                <div className="space-y-2">
                  {SAMPLE_CONVERSATIONS.map((conv) => (
                    <button
                      key={conv.id}
                      className="w-full flex items-start gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MessageSquare className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{conv.title}</p>
                        <p className="text-xs text-gray-500 truncate">{conv.preview}</p>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">{conv.timestamp}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Chat Messages */
            <div className="space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-[#1A237E] text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your question..."
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A237E] focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="w-12 h-12 bg-[#1A237E] text-white rounded-xl flex items-center justify-center hover:bg-[#3949AB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
