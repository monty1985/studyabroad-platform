/**
 * Zustand store for Intake Wizard
 * Manages wizard state with local persistence and API auto-save
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import type {
  IntakeSession,
  IntakeSessionPayload,
  IntakeScores,
  IntakeTask,
  CreateSessionRequest,
  UpdateSessionRequest,
  Actor,
  Intent
} from '../types/intake';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

interface IntakeStore {
  // State
  session: IntakeSession | null;
  currentStage: number;
  isLoading: boolean;
  error: string | null;
  scores: IntakeScores | null;
  tasks: IntakeTask[];

  // Session management
  createSession: (actor: Actor, intent: Intent) => Promise<void>;
  loadSession: (sessionId: string) => Promise<void>;

  // Stage navigation
  nextStage: () => void;
  previousStage: () => void;
  goToStage: (stage: number) => void;

  // Data updates (with auto-save debouncing)
  updatePayload: (data: Partial<IntakeSessionPayload>) => Promise<void>;

  // Scores and tasks
  refreshScores: () => Promise<void>;
  refreshTasks: () => Promise<void>;

  // Submission
  submitSession: () => Promise<void>;

  // Utility
  reset: () => void;
}

// Auto-save debounce timer
let autoSaveTimer: NodeJS.Timeout | null = null;

export const useIntakeStore = create<IntakeStore>()(
  persist(
    (set, get) => ({
      // Initial state
      session: null,
      currentStage: 1,
      isLoading: false,
      error: null,
      scores: null,
      tasks: [],

      // Create new session
      createSession: async (actor: Actor, intent: Intent) => {
        set({ isLoading: true, error: null });
        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.post<IntakeSession>(
            `${API_BASE}/intake/sessions`,
            { actor, intent } as CreateSessionRequest,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );

          set({
            session: response.data,
            currentStage: 1,
            scores: response.data.scores,
            isLoading: false
          });
        } catch (error: any) {
          set({
            error: error.response?.data?.detail || 'Failed to create session',
            isLoading: false
          });
          throw error;
        }
      },

      // Load existing session
      loadSession: async (sessionId: string) => {
        set({ isLoading: true, error: null });
        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.get<IntakeSession>(
            `${API_BASE}/intake/sessions/${sessionId}`,
            {
              headers: { 'Authorization': `Bearer ${token}` }
            }
          );

          set({
            session: response.data,
            currentStage: response.data.stage_pointer,
            scores: response.data.scores,
            isLoading: false
          });

          // Load tasks
          await get().refreshTasks();
        } catch (error: any) {
          set({
            error: error.response?.data?.detail || 'Failed to load session',
            isLoading: false
          });
          throw error;
        }
      },

      // Stage navigation
      nextStage: async () => {
        const { currentStage, session } = get();
        if (currentStage < 10) {
          const newStage = currentStage + 1;

          // Force immediate save before moving to next stage
          if (session && autoSaveTimer) {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = null;

            try {
              const token = localStorage.getItem('access_token');
              await axios.patch<IntakeSession>(
                `${API_BASE}/intake/sessions/${session.id}`,
                {
                  payload: session.payload,
                  stage_pointer: newStage
                } as UpdateSessionRequest,
                {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
            } catch (error: any) {
              console.error('Failed to save before stage change:', error);
            }
          }

          set({ currentStage: newStage });
        }
      },

      previousStage: () => {
        const { currentStage } = get();
        if (currentStage > 1) {
          set({ currentStage: currentStage - 1 });
        }
      },

      goToStage: (stage: number) => {
        if (stage >= 1 && stage <= 10) {
          set({ currentStage: stage });
        }
      },

      // Update payload with auto-save (debounced 2 seconds)
      updatePayload: async (data: Partial<IntakeSessionPayload>) => {
        const { session, currentStage } = get();
        if (!session) return;

        // Update local state immediately
        const updatedPayload = { ...session.payload, ...data };
        set({
          session: {
            ...session,
            payload: updatedPayload
          }
        });

        // Cancel previous auto-save timer
        if (autoSaveTimer) {
          clearTimeout(autoSaveTimer);
        }

        // Schedule auto-save after 2 seconds of inactivity
        autoSaveTimer = setTimeout(async () => {
          try {
            const token = localStorage.getItem('access_token');
            // Get the current session state (may have changed during debounce)
            const currentSession = get().session;
            if (!currentSession) return;

            const response = await axios.patch<IntakeSession>(
              `${API_BASE}/intake/sessions/${currentSession.id}`,
              {
                payload: currentSession.payload,  // Send accumulated payload
                stage_pointer: get().currentStage
              } as UpdateSessionRequest,
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            // Update with server response (includes recalculated scores)
            set({
              session: response.data,
              scores: response.data.scores
            });

            // Refresh tasks if scores changed significantly
            await get().refreshTasks();
          } catch (error: any) {
            console.error('Auto-save failed:', error);
            set({ error: 'Auto-save failed. Your progress may not be saved.' });
          }
        }, 2000);
      },

      // Refresh scores
      refreshScores: async () => {
        const { session } = get();
        if (!session) return;

        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.get<IntakeScores>(
            `${API_BASE}/intake/sessions/${session.id}/scores`,
            {
              headers: { 'Authorization': `Bearer ${token}` }
            }
          );

          set({ scores: response.data });
        } catch (error: any) {
          console.error('Failed to refresh scores:', error);
        }
      },

      // Refresh tasks
      refreshTasks: async () => {
        const { session } = get();
        if (!session) return;

        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.get<IntakeTask[]>(
            `${API_BASE}/intake/sessions/${session.id}/tasks`,
            {
              headers: { 'Authorization': `Bearer ${token}` }
            }
          );

          set({ tasks: response.data });
        } catch (error: any) {
          console.error('Failed to refresh tasks:', error);
        }
      },

      // Submit session (final step)
      submitSession: async () => {
        const { session } = get();
        if (!session) return;

        set({ isLoading: true, error: null });
        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.post(
            `${API_BASE}/intake/sessions/${session.id}/submit`,
            { confirm: true },
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );

          set({
            session: {
              ...session,
              completed_at: new Date().toISOString()
            },
            isLoading: false
          });

          return response.data;
        } catch (error: any) {
          set({
            error: error.response?.data?.detail || 'Failed to submit session',
            isLoading: false
          });
          throw error;
        }
      },

      // Reset store
      reset: () => {
        if (autoSaveTimer) {
          clearTimeout(autoSaveTimer);
        }
        set({
          session: null,
          currentStage: 1,
          isLoading: false,
          error: null,
          scores: null,
          tasks: []
        });
      }
    }),
    {
      name: 'intake-wizard-storage', // LocalStorage key
      partialize: (state) => ({
        // Only persist these fields
        session: state.session,
        currentStage: state.currentStage,
        scores: state.scores,
        tasks: state.tasks
      })
    }
  )
);
