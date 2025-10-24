import { useState, useEffect, useCallback } from 'react'
import { conversationService } from '../services/conversationService'
import type { ConversationListItem, ConversationDetail } from '../services/conversationService'

export function useConversations() {
  const [conversations, setConversations] = useState<ConversationListItem[]>([])
  const [currentConversation, setCurrentConversation] = useState<ConversationDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Load all conversations
   */
  const loadConversations = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await conversationService.listConversations()
      setConversations(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load conversations')
      console.error('Failed to load conversations:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Load a specific conversation with all messages
   */
  const loadConversation = useCallback(async (conversationId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await conversationService.getConversation(conversationId)
      setCurrentConversation(data)
      return data
    } catch (err: any) {
      setError(err.message || 'Failed to load conversation')
      console.error('Failed to load conversation:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Create a new conversation
   */
  const createConversation = useCallback(async (title?: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await conversationService.createConversation(title ? { title } : {})

      // Add to conversations list
      setConversations(prev => [
        {
          id: data.id,
          title: data.title,
          created_at: data.created_at,
          updated_at: data.updated_at,
          message_count: 0
        },
        ...prev
      ])

      setCurrentConversation(data)
      return data
    } catch (err: any) {
      setError(err.message || 'Failed to create conversation')
      console.error('Failed to create conversation:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Update conversation title
   */
  const updateConversationTitle = useCallback(async (conversationId: string, title: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await conversationService.updateConversation(conversationId, { title })

      // Update in conversations list
      setConversations(prev =>
        prev.map(conv =>
          conv.id === conversationId
            ? { ...conv, title: data.title, updated_at: data.updated_at }
            : conv
        )
      )

      // Update current conversation if it's the same one
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(data)
      }

      return data
    } catch (err: any) {
      setError(err.message || 'Failed to update conversation')
      console.error('Failed to update conversation:', err)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [currentConversation])

  /**
   * Delete a conversation
   */
  const deleteConversation = useCallback(async (conversationId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await conversationService.deleteConversation(conversationId)

      // Remove from conversations list
      setConversations(prev => prev.filter(conv => conv.id !== conversationId))

      // Clear current conversation if it's the same one
      if (currentConversation?.id === conversationId) {
        setCurrentConversation(null)
      }

      return true
    } catch (err: any) {
      setError(err.message || 'Failed to delete conversation')
      console.error('Failed to delete conversation:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [currentConversation])

  /**
   * Start a new conversation (clears current)
   */
  const startNewConversation = useCallback(() => {
    setCurrentConversation(null)
    setError(null)
  }, [])

  /**
   * Refresh conversation list and reload current conversation if exists
   */
  const refresh = useCallback(async () => {
    await loadConversations()
    if (currentConversation) {
      await loadConversation(currentConversation.id)
    }
  }, [loadConversations, loadConversation, currentConversation])

  // Load conversations on mount
  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  return {
    // State
    conversations,
    currentConversation,
    isLoading,
    error,

    // Actions
    loadConversations,
    loadConversation,
    createConversation,
    updateConversationTitle,
    deleteConversation,
    startNewConversation,
    refresh
  }
}
