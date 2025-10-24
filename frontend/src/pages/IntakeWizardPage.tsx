/**
 * IntakeWizardPage - Main page for the intake wizard
 * Orchestrates the 10-stage wizard experience
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIntakeStore } from '../features/intake/store/intakeStore';
import { WizardShell } from '../features/intake/components/WizardShell';
import { Stage1HelloGoals } from '../features/intake/components/stages/Stage1HelloGoals';
import { Stage2Timeline } from '../features/intake/components/stages/Stage2Timeline';
import { Stage3Budget } from '../features/intake/components/stages/Stage3Budget';
import { Stage4Academics } from '../features/intake/components/stages/Stage4Academics';
import { Stage5ProgramFit } from '../features/intake/components/stages/Stage5ProgramFit';
import { Stage6Documents } from '../features/intake/components/stages/Stage6Documents';
import { Stage7Visa } from '../features/intake/components/stages/Stage7Visa';
import { Stage8Support } from '../features/intake/components/stages/Stage8Support';
import { Stage9ParentView } from '../features/intake/components/stages/Stage9ParentView';
import { Stage10Review } from '../features/intake/components/stages/Stage10Review';

export const IntakeWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, currentStage, createSession, loadSession, reset } = useIntakeStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeWizard = async () => {
      // Check if there's an existing session in localStorage
      if (session) {
        try {
          // Try to load the latest version from backend
          await loadSession(session.id);
        } catch (error) {
          console.error('Failed to load session:', error);
          // If loading fails, start fresh
          reset();
        }
      }

      setIsInitializing(false);
    };

    initializeWizard();
  }, []);

  // Handler to start a new session
  const handleStartWizard = async (actor: 'student' | 'parent' | 'both', intent: 'explore' | 'prepare' | 'apply') => {
    try {
      await createSession(actor, intent);
    } catch (error) {
      console.error('Failed to create session:', error);
      alert('Failed to start wizard. Please try again.');
    }
  };

  // Render the appropriate stage component
  const renderStage = () => {
    switch (currentStage) {
      case 1:
        return <Stage1HelloGoals />;
      case 2:
        return <Stage2Timeline />;
      case 3:
        return <Stage3Budget />;
      case 4:
        return <Stage4Academics />;
      case 5:
        return <Stage5ProgramFit />;
      case 6:
        return <Stage6Documents />;
      case 7:
        return <Stage7Visa />;
      case 8:
        return <Stage8Support />;
      case 9:
        // Stage 9 is conditional - only for parent/both actors
        return session?.actor === 'parent' || session?.actor === 'both'
          ? <Stage9ParentView />
          : <Stage10Review />;
      case 10:
        return <Stage10Review />;
      default:
        return <Stage1HelloGoals />;
    }
  };

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile wizard...</p>
        </div>
      </div>
    );
  }

  // Show welcome screen if no session exists
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome to Your Study Abroad Journey!
            </h1>
            <p className="text-lg text-gray-600">
              Let's build your personalized profile and action plan
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <span className="text-2xl">✅</span>
              <div>
                <h3 className="font-medium text-gray-900">Smart Recommendations</h3>
                <p className="text-sm text-gray-600">Get personalized university and program suggestions</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
              <span className="text-2xl">📊</span>
              <div>
                <h3 className="font-medium text-gray-900">Real-time Scoring</h3>
                <p className="text-sm text-gray-600">Track your readiness with live score updates</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg">
              <span className="text-2xl">✍️</span>
              <div>
                <h3 className="font-medium text-gray-900">Personalized Tasks</h3>
                <p className="text-sm text-gray-600">Get a custom action plan with deadlines</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => handleStartWizard('student', 'prepare')}
              className="w-full py-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Start My Profile
            </button>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-6">
            Takes about 10-15 minutes • Progress auto-saved
          </p>
        </div>
      </div>
    );
  }

  // Render the wizard with current stage
  return (
    <WizardShell>
      {renderStage()}
    </WizardShell>
  );
};
