/**
 * Stage 2: Timeline
 * Captures preferred intake period and journey phase
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, TrendingUp } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';
import { INTAKE_PERIODS, JOURNEY_PHASES } from '../../types/intake';

// Zod validation schema
const stage2Schema = z.object({
  preferred_intake: z.string().optional(),
  journey_phase: z.string().optional()
});

type Stage2FormData = z.infer<typeof stage2Schema>;

export const Stage2Timeline: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
    formState: { errors }
  } = useForm<Stage2FormData>({
    resolver: zodResolver(stage2Schema),
    defaultValues: {
      preferred_intake: session?.payload.preferred_intake,
      journey_phase: session?.payload.journey_phase
    }
  });

  // Watch form values for auto-save
  const formValues = watch();

  useEffect(() => {
    // Auto-save when form values change
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);

    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Timeline & Journey Phase
        </h2>
        <p className="text-gray-600">
          Understanding your timeline helps us create a realistic action plan
        </p>
      </div>

      <form className="space-y-8">
        {/* Preferred Intake */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Calendar className="w-4 h-4" />
            When do you plan to start your program?
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {INTAKE_PERIODS.map((period) => (
              <label
                key={period}
                className={`relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('preferred_intake') === period
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('preferred_intake')}
                  value={period}
                  className="sr-only"
                />
                <span className="font-medium text-gray-900">{period}</span>
              </label>
            ))}
          </div>
          {errors.preferred_intake && (
            <p className="mt-2 text-sm text-red-600">{errors.preferred_intake.message}</p>
          )}
        </div>

        {/* Journey Phase */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <TrendingUp className="w-4 h-4" />
            Where are you in your journey?
          </label>
          <div className="space-y-3">
            {[
              {
                value: 'Just Exploring',
                label: 'Just Exploring',
                desc: 'Researching options, not sure yet',
                icon: '🔍'
              },
              {
                value: 'Preparing',
                label: 'Preparing',
                desc: 'Taking tests, gathering documents',
                icon: '📚'
              },
              {
                value: 'Applying',
                label: 'Applying',
                desc: 'Submitting applications now',
                icon: '✍️'
              },
              {
                value: 'Admitted',
                label: 'Admitted',
                desc: 'Already received offers',
                icon: '🎉'
              }
            ].map((phase) => (
              <label
                key={phase.value}
                className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('journey_phase') === phase.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('journey_phase')}
                  value={phase.value}
                  className="sr-only"
                />
                <span className="text-2xl">{phase.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{phase.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{phase.desc}</div>
                </div>
              </label>
            ))}
          </div>
          {errors.journey_phase && (
            <p className="mt-2 text-sm text-red-600">{errors.journey_phase.message}</p>
          )}
        </div>
      </form>

      {/* Timeline Info */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-900 mb-2">📅 Application Timelines</h4>
        <div className="space-y-1 text-sm text-yellow-800">
          <p><strong>Fall 2025:</strong> Applications typically open Sept 2024, deadlines Dec 2024 - Feb 2025</p>
          <p><strong>Spring 2026:</strong> Applications typically open May 2025, deadlines Aug 2025 - Oct 2025</p>
          <p className="mt-2 text-xs text-yellow-700">
            * Timelines vary by university and program. We'll help you track specific deadlines.
          </p>
        </div>
      </div>
    </div>
  );
};
