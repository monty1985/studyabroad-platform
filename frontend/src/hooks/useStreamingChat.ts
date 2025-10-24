import { useState, useCallback } from 'react'
import { authService } from '../services/authService'

interface StreamEvent {
  type: 'start' | 'token' | 'end' | 'error'
  content?: string
  conversation_id?: string
}

interface UseStreamingChatProps {
  onToken?: (token: string) => void
  onComplete?: (fullMessage: string) => void
  onError?: (error: string) => void
  onConversationCreated?: (conversationId: string) => void
}

export function useStreamingChat({ onToken, onComplete, onError, onConversationCreated }: UseStreamingChatProps = {}) {
  const [isStreaming, setIsStreaming] = useState(false)
  const [currentMessage, setCurrentMessage] = useState('')

  const sendMessage = useCallback(async (message: string, conversationId?: string) => {
    if (!message.trim()) return

    setIsStreaming(true)
    setCurrentMessage('')

    try {
      const token = authService.getAccessToken()
      if (!token) {
        throw new Error('Not authenticated')
      }

      const response = await fetch('http://localhost:8000/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message,
          conversation_id: conversationId || null
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      if (!response.body) {
        throw new Error('No response body')
      }

      // Read the stream
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        // Decode the chunk
        buffer += decoder.decode(value, { stream: true })

        // Split by newlines to get individual SSE messages
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // Keep the last incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.substring(6)

            try {
              const event: StreamEvent = JSON.parse(data)

              if (event.type === 'start') {
                // Stream started
                fullContent = ''
                // Notify parent of conversation creation
                if (event.conversation_id && onConversationCreated) {
                  onConversationCreated(event.conversation_id)
                }
              } else if (event.type === 'token' && event.content) {
                // Append token
                fullContent = event.content
                setCurrentMessage(event.content)
                if (onToken) {
                  onToken(event.content)
                }
              } else if (event.type === 'end') {
                // Stream complete
                if (onComplete) {
                  onComplete(fullContent.trim())
                }
              } else if (event.type === 'error') {
                throw new Error(event.content || 'Unknown error')
              }
            } catch (parseError) {
              console.error('Failed to parse SSE event:', data, parseError)
            }
          }
        }
      }

      setIsStreaming(false)

    } catch (error: any) {
      console.error('Streaming error:', error)
      setIsStreaming(false)

      if (onError) {
        onError(error.message || 'Failed to send message')
      }
    }
  }, [onToken, onComplete, onError, onConversationCreated])

  return {
    sendMessage,
    isStreaming,
    currentMessage
  }
}
