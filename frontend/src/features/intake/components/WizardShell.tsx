/**
 * WizardShell - Main layout wrapper for intake wizard
 * Provides navigation, progress bar, and score display
 */

import React from 'react';
import { ChevronLeft, ChevronRight, Home, Save } from 'lucide-react';
import { useIntakeStore } from '../store/intakeStore';

interface WizardShellProps {
  children: React.ReactNode;
}

const STAGE_TITLES = [
  'Welcome & Goals',
  'Timeline',
  'Budget',
  'Academics',
  'Program Fit',
  'Documents',
  'Visa',
  'Support',
  'Parent View',
  'Review & Submit'
];

export const WizardShell: React.FC<WizardShellProps> = ({ children }) => {
  const {
    currentStage,
    scores,
    session,
    isLoading,
    error,
    nextStage,
    previousStage
  } = useIntakeStore();

  const progress = (currentStage / 10) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Progress */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          {/* Top bar with logo and stage */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Home className="w-6 h-6 text-blue-600" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  Study Abroad Profile
                </h1>
                <p className="text-sm text-gray-500">
                  Step {currentStage} of 10: {STAGE_TITLES[currentStage - 1]}
                </p>
              </div>
            </div>

            {/* Auto-save indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Save className="w-4 h-4 animate-pulse" />
                <span>Saving...</span>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="relative">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-500">Start</span>
              <span className="text-xs text-gray-500">{Math.round(progress)}% Complete</span>
              <span className="text-xs text-gray-500">Finish</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Scores display */}
        {scores && (
          <div className="mb-6 grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-500 mb-1">Exposure</div>
              <div className="text-2xl font-bold text-blue-600">
                {scores.exposure.toFixed(1)}/10
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Study abroad familiarity
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-500 mb-1">Readiness</div>
              <div className="text-2xl font-bold text-green-600">
                {Math.round(scores.readiness)}%
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Application prep
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-500 mb-1">Affordability</div>
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(scores.affordability)}%
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Financial readiness
              </div>
            </div>
          </div>
        )}

        {/* Stage content */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          {children}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={previousStage}
            disabled={currentStage === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              currentStage === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              Stage {currentStage} of 10
            </span>
          </div>

          <button
            onClick={nextStage}
            disabled={currentStage === 10}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              currentStage === 10
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Helper text */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Your progress is automatically saved every 2 seconds
          </p>
        </div>
      </div>
    </div>
  );
};
