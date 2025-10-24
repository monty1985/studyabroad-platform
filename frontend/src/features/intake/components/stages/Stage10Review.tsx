/**
 * Stage 10: Review & Submit
 * Final review of all information and submission
 */

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';
import { useNavigate } from 'react-router-dom';

const stage10Schema = z.object({
  terms_accepted: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms and conditions to proceed'
  }),
  marketing_consent: z.boolean().optional(),
});

type Stage10FormData = z.infer<typeof stage10Schema>;

export const Stage10Review: React.FC = () => {
  const navigate = useNavigate();
  const { session, updatePayload, scores, tasks, submitSession, reset } = useIntakeStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isAlreadyCompleted, setIsAlreadyCompleted] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm<Stage10FormData>({
    resolver: zodResolver(stage10Schema),
    defaultValues: {
      terms_accepted: false,
      marketing_consent: session?.payload.marketing_consent || false,
    }
  });

  const formValues = watch();

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);
    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  // Check if session is already completed on mount
  useEffect(() => {
    if (session?.completed_at) {
      setIsAlreadyCompleted(true);
      setSubmitError('This profile has already been submitted successfully. You can start a new session or return to the dashboard.');
    }
  }, [session?.completed_at]);

  const onSubmit = async (data: Stage10FormData) => {
    if (!data.terms_accepted) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await submitSession();
      // On success, redirect to dashboard
      alert('Profile submitted successfully! Your personalized recommendations and tasks are being generated.');
      navigate('/dashboard');
    } catch (error: any) {
      // Extract detailed error message from API response
      const errorDetail = error.response?.data?.detail;

      // If already completed, show a helpful message
      if (errorDetail === 'Session already completed') {
        setIsAlreadyCompleted(true);
        setSubmitError('This profile has already been submitted successfully. You can start a new session or return to the dashboard.');
      } else {
        const errorMessage = errorDetail || error.message || 'Failed to submit. Please try again.';
        setSubmitError(errorMessage);
      }

      console.error('Submission error:', error);
      console.error('Error response:', error.response?.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const completionPercentage = Math.round(
    ((scores?.exposure || 0) / 10 * 33) +
    ((scores?.readiness || 0) / 100 * 33) +
    ((scores?.affordability || 0) / 100 * 34)
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Submit</h2>
        <p className="text-gray-600">
          Review your information and submit your profile
        </p>
      </div>

      {/* Score Summary */}
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Readiness Summary</h3>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">{scores?.exposure.toFixed(1) || '0.0'}/10</div>
            <div className="text-sm text-gray-600 mt-1">Exposure Score</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-600">{Math.round(scores?.readiness || 0)}%</div>
            <div className="text-sm text-gray-600 mt-1">Readiness Score</div>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">{Math.round(scores?.affordability || 0)}%</div>
            <div className="text-sm text-gray-600 mt-1">Affordability Score</div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Profile Completion</span>
            <span className="text-sm font-bold text-gray-900">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Next Steps Preview */}
      {tasks && tasks.length > 0 && (
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Your Personalized Action Plan ({tasks.length} Tasks)
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            We've created a customized task list based on your profile. Here's a preview:
          </p>
          <div className="space-y-2">
            {tasks.slice(0, 5).map((task, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`} />
                <span className="text-sm text-gray-900">{task.title}</span>
              </div>
            ))}
            {tasks.length > 5 && (
              <p className="text-sm text-gray-500 text-center py-2">
                + {tasks.length - 5} more tasks
              </p>
            )}
          </div>
        </div>
      )}

      {/* Terms and Submission */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms & Conditions</h3>

          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('terms_accepted')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <span className="text-gray-900">
                  I accept the <a href="#" className="text-blue-600 hover:underline">Terms and Conditions</a> and{' '}
                  <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a> *
                </span>
                {errors.terms_accepted && (
                  <p className="mt-1 text-sm text-red-600">{errors.terms_accepted.message}</p>
                )}
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('marketing_consent')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <span className="text-gray-600">
                I agree to receive updates, newsletters, and promotional content from StudyAbroad.com
              </span>
            </label>
          </div>
        </div>

        {submitError && (
          <div className={`border rounded-lg p-4 flex items-start gap-3 ${
            isAlreadyCompleted
              ? 'bg-blue-50 border-blue-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              isAlreadyCompleted ? 'text-blue-600' : 'text-red-600'
            }`} />
            <div className="flex-1">
              <p className={`font-medium ${isAlreadyCompleted ? 'text-blue-900' : 'text-red-900'}`}>
                {isAlreadyCompleted ? 'Already Submitted' : 'Submission Failed'}
              </p>
              <p className={`text-sm mt-1 ${isAlreadyCompleted ? 'text-blue-700' : 'text-red-700'}`}>
                {submitError}
              </p>
              {isAlreadyCompleted && (
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => {
                      reset();
                      navigate('/intake');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Start New Session
                  </button>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
                  >
                    Go to Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !watch('terms_accepted')}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Submitting...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Submit My Profile
            </>
          )}
        </button>
      </form>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">🎉 What Happens Next?</h4>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Your profile will be saved to your dashboard</li>
          <li>• You'll get access to your personalized action plan and task list</li>
          <li>• Our AI counselor will be available to answer your questions</li>
          <li>• You'll receive university and program recommendations based on your profile</li>
          <li>• Our team will review your profile and may reach out with additional guidance</li>
        </ul>
      </div>
    </div>
  );
};
