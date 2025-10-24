/**
 * Stage 1: Hello & Goals
 * Captures actor, intent, degree level, programs, and target countries
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, Target, Globe } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';
import type { Actor, Intent, DegreeLevel, Country } from '../../types/intake';
import { COUNTRIES } from '../../types/intake';

// Zod validation schema
const stage1Schema = z.object({
  actor: z.enum(['student', 'parent', 'both'], {
    required_error: 'Please select who is completing this form'
  }),
  intent: z.enum(['explore', 'prepare', 'apply'], {
    required_error: 'Please select your primary goal'
  }),
  target_degree_level: z.enum(['Bachelors', 'Masters', 'PhD']).optional(),
  target_programs: z.array(z.string()).optional(),
  target_countries: z.array(z.string()).min(1, 'Please select at least one country')
});

type Stage1FormData = z.infer<typeof stage1Schema>;

export const Stage1HelloGoals: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Stage1FormData>({
    resolver: zodResolver(stage1Schema),
    defaultValues: {
      actor: session?.actor || 'student',
      intent: session?.intent || 'explore',
      target_degree_level: session?.payload.target_degree_level,
      target_programs: session?.payload.target_programs || [],
      target_countries: session?.payload.target_countries || []
    }
  });

  // Watch form values for auto-save
  const formValues = watch();

  useEffect(() => {
    // Auto-save when form values change
    const timer = setTimeout(() => {
      // Filter out actor and intent (they're top-level session fields, not payload)
      const { actor, intent, ...payloadData } = formValues;
      updatePayload(payloadData);
    }, 500);

    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  // Handle program input
  const [programInput, setProgramInput] = React.useState('');
  const currentPrograms = watch('target_programs') || [];

  const addProgram = () => {
    if (programInput.trim()) {
      setValue('target_programs', [...currentPrograms, programInput.trim()]);
      setProgramInput('');
    }
  };

  const removeProgram = (index: number) => {
    setValue('target_programs', currentPrograms.filter((_, i) => i !== index));
  };

  // Handle country selection
  const currentCountries = watch('target_countries') || [];

  const toggleCountry = (country: string) => {
    if (currentCountries.includes(country)) {
      setValue('target_countries', currentCountries.filter(c => c !== country));
    } else {
      setValue('target_countries', [...currentCountries, country]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome! Let's Get Started
        </h2>
        <p className="text-gray-600">
          Tell us about your study abroad goals so we can personalize your experience
        </p>
      </div>

      <form className="space-y-8">
        {/* Who is completing this? */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Who is completing this form? *
          </label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: 'student', label: 'Student', desc: "I'm the student" },
              { value: 'parent', label: 'Parent', desc: "I'm the parent/guardian" },
              { value: 'both', label: 'Both', desc: 'Student and parent together' }
            ].map((option) => (
              <label
                key={option.value}
                className={`relative flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('actor') === option.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('actor')}
                  value={option.value}
                  className="sr-only"
                />
                <span className="font-medium text-gray-900">{option.label}</span>
                <span className="text-sm text-gray-500 mt-1">{option.desc}</span>
              </label>
            ))}
          </div>
          {errors.actor && (
            <p className="mt-2 text-sm text-red-600">{errors.actor.message}</p>
          )}
        </div>

        {/* Primary Goal */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Target className="w-4 h-4" />
            What's your primary goal? *
          </label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: 'explore', label: 'Just Exploring', desc: 'Learning about options' },
              { value: 'prepare', label: 'Preparing', desc: 'Getting ready to apply' },
              { value: 'apply', label: 'Applying', desc: 'Ready to apply now' }
            ].map((option) => (
              <label
                key={option.value}
                className={`relative flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  watch('intent') === option.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  {...register('intent')}
                  value={option.value}
                  className="sr-only"
                />
                <span className="font-medium text-gray-900">{option.label}</span>
                <span className="text-sm text-gray-500 mt-1">{option.desc}</span>
              </label>
            ))}
          </div>
          {errors.intent && (
            <p className="mt-2 text-sm text-red-600">{errors.intent.message}</p>
          )}
        </div>

        {/* Degree Level */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <GraduationCap className="w-4 h-4" />
            What degree are you pursuing?
          </label>
          <select
            {...register('target_degree_level')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          >
            <option value="">Select degree level</option>
            <option value="Bachelors">Bachelors (Undergraduate)</option>
            <option value="Masters">Masters (Postgraduate)</option>
            <option value="PhD">PhD (Doctoral)</option>
          </select>
        </div>

        {/* Programs of Interest */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What programs are you interested in?
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={programInput}
              onChange={(e) => setProgramInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addProgram())}
              placeholder="e.g., Computer Science, Data Science"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addProgram}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          {currentPrograms.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {currentPrograms.map((program, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {program}
                  <button
                    type="button"
                    onClick={() => removeProgram(index)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Target Countries */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Globe className="w-4 h-4" />
            Which countries are you considering? *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {COUNTRIES.map((country) => (
              <label
                key={country}
                className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  currentCountries.includes(country)
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={currentCountries.includes(country)}
                  onChange={() => toggleCountry(country)}
                  className="sr-only"
                />
                <span className="font-medium text-gray-900">{country}</span>
              </label>
            ))}
          </div>
          {errors.target_countries && (
            <p className="mt-2 text-sm text-red-600">{errors.target_countries.message}</p>
          )}
        </div>
      </form>

      {/* Helper text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Your answers help us calculate your readiness score and generate
          a personalized task list. You can change these anytime.
        </p>
      </div>
    </div>
  );
};
