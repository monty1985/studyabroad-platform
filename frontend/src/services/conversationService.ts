import axios from 'axios'
import { authService } from './authService'

const API_BASE_URL = 'http://localhost:8000/api'

export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type ConversationListItem = {
  id: string
  title: string | null
  created_at: string
  updated_at: string
  message_count: number
}

export type ConversationDetail = {
  id: string
  title: string | null
  created_at: string
  updated_at: string
  messages: Message[]
}

export type CreateConversationRequest = {
  title?: string
}

export type UpdateConversationRequest = {
  title: string
}

class ConversationService {
  private getAuthHeader() {
    const token = authService.getAccessToken()
    return {
      Authorization: `Bearer ${token}`
    }
  }

  /**
   * Get list of all conversations for the current user
   * Ordered by most recent first
   */
  async listConversations(): Promise<ConversationListItem[]> {
    try {
      const response = await axios.get<ConversationListItem[]>(
        `${API_BASE_URL}/conversations/`,
        {
          headers: this.getAuthHeader()
        }
      )
      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      throw new Error('Failed to fetch conversations.')
    }
  }

  /**
   * Create a new conversation
   */
  async createConversation(request: CreateConversationRequest = {}): Promise<ConversationDetail> {
    try {
      const response = await axios.post<ConversationDetail>(
        `${API_BASE_URL}/conversations/`,
        request,
        {
          headers: this.getAuthHeader()
        }
      )
      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      throw new Error('Failed to create conversation.')
    }
  }

  /**
   * Get a conversation with all its messages
   */
  async getConversation(conversationId: string): Promise<ConversationDetail> {
    try {
      const response = await axios.get<ConversationDetail>(
        `${API_BASE_URL}/conversations/${conversationId}`,
        {
          headers: this.getAuthHeader()
        }
      )
      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.status === 404) {
        throw new Error('Conversation not found.')
      }
      throw new Error('Failed to fetch conversation.')
    }
  }

  /**
   * Update a conversation (e.g., change title)
   */
  async updateConversation(
    conversationId: string,
    request: UpdateConversationRequest
  ): Promise<ConversationDetail> {
    try {
      const response = await axios.patch<ConversationDetail>(
        `${API_BASE_URL}/conversations/${conversationId}`,
        request,
        {
          headers: this.getAuthHeader()
        }
      )
      return response.data
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.status === 404) {
        throw new Error('Conversation not found.')
      }
      throw new Error('Failed to update conversation.')
    }
  }

  /**
   * Delete a conversation and all its messages
   */
  async deleteConversation(conversationId: string): Promise<void> {
    try {
      await axios.delete(
        `${API_BASE_URL}/conversations/${conversationId}`,
        {
          headers: this.getAuthHeader()
        }
      )
    } catch (error: any) {
      if (error.response?.status === 401) {
        authService.logout()
        throw new Error('Session expired. Please log in again.')
      }
      if (error.response?.status === 404) {
        throw new Error('Conversation not found.')
      }
      throw new Error('Failed to delete conversation.')
    }
  }
}

export const conversationService = new ConversationService()
