/**
 * Stage 9: Parent View
 * Conditional stage - only shown if actor is 'parent' or 'both'
 * Captures parent-specific information
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Users, DollarSign, MessageSquare } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

const stage9Schema = z.object({
  parent_financial_commitment: z.enum(['Full', 'Partial', 'None']).optional(),
  parent_support_level: z.enum(['High', 'Medium', 'Low']).optional(),
  parent_communication_preference: z.enum(['Email', 'Phone', 'Both']).optional(),
  parent_involvement: z.string().optional(),
});

type Stage9FormData = z.infer<typeof stage9Schema>;

export const Stage9ParentView: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
  } = useForm<Stage9FormData>({
    resolver: zodResolver(stage9Schema),
    defaultValues: {
      parent_financial_commitment: session?.payload.parent_financial_commitment,
      parent_support_level: session?.payload.parent_support_level,
      parent_communication_preference: session?.payload.parent_communication_preference,
      parent_involvement: session?.payload.parent_involvement,
    }
  });

  const formValues = watch();

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);
    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Parent/Guardian Information</h2>
        <p className="text-gray-600">
          Help us understand your role and involvement in your child's study abroad journey
        </p>
      </div>

      <form className="space-y-6">
        {/* Financial Commitment */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <DollarSign className="w-4 h-4" />
            Financial Commitment Level
          </label>
          <div className="space-y-2">
            {[
              { value: 'Full', label: 'Full Financial Support', desc: 'I will cover all education expenses' },
              { value: 'Partial', label: 'Partial Financial Support', desc: 'I will contribute partially, student will need loans/scholarships' },
              { value: 'None', label: 'Student Self-Funded', desc: 'Student will arrange their own funding' },
            ].map((option) => (
              <label
                key={option.value}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('parent_financial_commitment') === option.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('parent_financial_commitment')}
                  value={option.value}
                  className="sr-only"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{option.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Support Level */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Users className="w-4 h-4" />
            Overall Support & Involvement Level
          </label>
          <div className="space-y-2">
            {[
              { value: 'High', label: 'Highly Involved', desc: 'I want to be involved in every major decision' },
              { value: 'Medium', label: 'Moderately Involved', desc: 'I want updates and to be consulted on important matters' },
              { value: 'Low', label: 'Limited Involvement', desc: 'I trust my child to make decisions independently' },
            ].map((option) => (
              <label
                key={option.value}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('parent_support_level') === option.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('parent_support_level')}
                  value={option.value}
                  className="sr-only"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{option.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Communication Preference */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <MessageSquare className="w-4 h-4" />
            Preferred Communication Method
          </label>
          <div className="space-y-2">
            {[
              { value: 'Email', label: 'Email', desc: 'Send updates and notifications via email' },
              { value: 'Phone', label: 'Phone Calls', desc: 'Prefer phone conversations for important updates' },
              { value: 'Both', label: 'Both Email & Phone', desc: 'Use both methods as appropriate' },
            ].map((option) => (
              <label
                key={option.value}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('parent_communication_preference') === option.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('parent_communication_preference')}
                  value={option.value}
                  className="sr-only"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{option.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{option.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Additional Comments */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Any Specific Concerns or Requirements?
          </label>
          <textarea
            {...register('parent_involvement')}
            rows={4}
            placeholder="Share any specific concerns, expectations, or requirements you'd like us to know..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>
      </form>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-900 mb-2">👨‍👩‍👧‍👦 Supporting Your Child's Dreams</h4>
        <p className="text-sm text-green-800">
          We understand that supporting your child's study abroad journey is a significant decision. Our team will keep you
          informed every step of the way and ensure all your concerns are addressed. We offer parent-specific guidance on
          financial planning, visa processes, and student safety abroad.
        </p>
      </div>
    </div>
  );
};
