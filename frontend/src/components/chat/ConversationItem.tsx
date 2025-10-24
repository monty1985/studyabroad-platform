import { useState } from 'react'
import type { ConversationListItem } from '../../services/conversationService'

interface ConversationItemProps {
  conversation: ConversationListItem
  isActive: boolean
  onSelect: () => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}

export default function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(conversation.title || 'New Conversation')
  const [showMenu, setShowMenu] = useState(false)

  const handleSave = () => {
    if (editedTitle.trim()) {
      onRename(conversation.id, editedTitle.trim())
      setIsEditing(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      setIsEditing(false)
      setEditedTitle(conversation.title || 'New Conversation')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return 'Today'
    } else if (diffDays === 1) {
      return 'Yesterday'
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }

  return (
    <div
      className={`group relative px-3 py-2 rounded-lg cursor-pointer transition-colors ${
        isActive
          ? 'bg-[#FF8C42] text-white'
          : 'hover:bg-gray-100 text-gray-700'
      }`}
      onClick={onSelect}
      onMouseEnter={() => setShowMenu(true)}
      onMouseLeave={() => setShowMenu(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyPress}
              onClick={(e) => e.stopPropagation()}
              className="w-full px-2 py-1 text-sm bg-white text-gray-900 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#FF8C42]"
              autoFocus
            />
          ) : (
            <div>
              <h3 className="text-sm font-medium truncate">
                {conversation.title || 'New Conversation'}
              </h3>
              <div className={`flex items-center gap-2 text-xs mt-1 ${
                isActive ? 'text-white/80' : 'text-gray-500'
              }`}>
                <span>{formatDate(conversation.updated_at)}</span>
                <span>•</span>
                <span>{conversation.message_count} messages</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Menu */}
        {showMenu && !isEditing && (
          <div className="flex items-center gap-1 ml-2">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setIsEditing(true)
              }}
              className={`p-1 rounded hover:bg-gray-200 ${
                isActive ? 'text-white hover:bg-white/20' : 'text-gray-600'
              }`}
              title="Rename"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('Delete this conversation?')) {
                  onDelete(conversation.id)
                }
              }}
              className={`p-1 rounded hover:bg-red-100 ${
                isActive ? 'text-white hover:bg-red-500/20' : 'text-red-600'
              }`}
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
