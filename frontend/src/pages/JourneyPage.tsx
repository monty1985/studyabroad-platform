/**
 * Journey Page - Visual timeline of the 10-stage onboarding journey
 */

import { useNavigate } from 'react-router-dom';
import { useIntakeStore } from '../features/intake/store/intakeStore';
import { CheckCircle2, Circle, Lock } from 'lucide-react';

const STAGES = [
  { number: 1, title: 'Hello & Goals', description: 'Your study abroad aspirations' },
  { number: 2, title: 'Timeline', description: 'When do you plan to start?' },
  { number: 3, title: 'Budget', description: 'Financial planning' },
  { number: 4, title: 'Academics', description: 'Educational background & test scores' },
  { number: 5, title: 'Program Fit', description: 'Research interests & career goals' },
  { number: 6, title: 'Documents', description: 'Required documentation' },
  { number: 7, title: 'Visa', description: 'Visa requirements & preferences' },
  { number: 8, title: 'Support', description: 'Where you need help' },
  { number: 9, title: 'Parent View', description: 'Parent/guardian information' },
  { number: 10, title: 'Review & Submit', description: 'Final review and submission' },
];

export default function JourneyPage() {
  const navigate = useNavigate();
  const { session } = useIntakeStore();
  const currentStage = session?.stage_pointer || 0;

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Journey</h1>
          <p className="text-gray-600">
            Track your progress through the 10-stage onboarding process
          </p>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-bold text-[#1A237E]">
              {Math.round((currentStage / 10) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-[#1A237E] to-[#3949AB] h-3 rounded-full transition-all duration-500"
              style={{ width: `${(currentStage / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* Stages */}
        <div className="space-y-4">
          {STAGES.map((stage) => {
            const isCompleted = currentStage >= stage.number;
            const isCurrent = currentStage === stage.number - 1;
            const isLocked = currentStage < stage.number - 1;

            return (
              <button
                key={stage.number}
                onClick={() => !isLocked && navigate('/intake')}
                disabled={isLocked}
                className={`w-full flex items-center gap-4 p-6 rounded-xl transition-all ${
                  isCompleted
                    ? 'bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white shadow-lg'
                    : isCurrent
                    ? 'bg-white border-2 border-[#FBC02D] shadow-md'
                    : 'bg-white border border-gray-200 opacity-60'
                } ${!isLocked && 'hover:shadow-lg cursor-pointer'}`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted
                      ? 'bg-white/20'
                      : isCurrent
                      ? 'bg-[#FBC02D]'
                      : 'bg-gray-100'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  ) : isLocked ? (
                    <Lock className="w-6 h-6 text-gray-400" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#1A237E]" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        isCompleted ? 'text-white/80' : 'text-gray-500'
                      }`}
                    >
                      Stage {stage.number}
                    </span>
                    {isCurrent && (
                      <span className="px-2 py-1 bg-[#FBC02D] text-white text-xs font-bold rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                  <h3
                    className={`text-lg font-bold ${
                      isCompleted ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {stage.title}
                  </h3>
                  <p
                    className={`text-sm ${
                      isCompleted ? 'text-white/70' : 'text-gray-600'
                    }`}
                  >
                    {stage.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        {currentStage < 10 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => navigate('/intake')}
              className="px-8 py-4 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-xl font-semibold hover:shadow-xl transition-all"
            >
              Continue Journey
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
