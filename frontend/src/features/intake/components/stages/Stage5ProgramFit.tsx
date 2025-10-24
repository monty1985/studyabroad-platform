/**
 * Stage 5: Program Fit
 * Captures research interests, career goals, work experience
 */

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, Target, Lightbulb } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

const stage5Schema = z.object({
  research_interests: z.array(z.string()).optional(),
  career_goals: z.string().optional(),
  preferred_specializations: z.array(z.string()).optional(),
  shortlisted_universities: z.array(z.string()).optional(),
  previous_counseling: z.boolean().optional(),
  is_reapplicant: z.boolean().optional(),

  // Work experience
  is_working: z.boolean().optional(),
  company_name: z.string().optional(),
  job_title: z.string().optional(),
  work_years: z.number().min(0).optional(),
  work_relevant: z.boolean().optional(),
});

type Stage5FormData = z.infer<typeof stage5Schema>;

export const Stage5ProgramFit: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const [researchInput, setResearchInput] = useState('');
  const [specializationInput, setSpecializationInput] = useState('');
  const [universityInput, setUniversityInput] = useState('');

  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Stage5FormData>({
    resolver: zodResolver(stage5Schema),
    defaultValues: {
      research_interests: session?.payload.research_interests || [],
      career_goals: session?.payload.career_goals,
      preferred_specializations: session?.payload.preferred_specializations || [],
      shortlisted_universities: session?.payload.shortlisted_universities || [],
      previous_counseling: session?.payload.previous_counseling || false,
      is_reapplicant: session?.payload.is_reapplicant || false,
      is_working: session?.payload.is_working || false,
      company_name: session?.payload.company_name,
      job_title: session?.payload.job_title,
      work_years: session?.payload.work_years,
      work_relevant: session?.payload.work_relevant || false,
    }
  });

  const formValues = watch();
  const isWorking = watch('is_working');

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);
    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  const researchInterests = watch('research_interests') || [];
  const specializations = watch('preferred_specializations') || [];
  const universities = watch('shortlisted_universities') || [];

  const addResearch = () => {
    if (researchInput.trim()) {
      setValue('research_interests', [...researchInterests, researchInput.trim()]);
      setResearchInput('');
    }
  };

  const removeResearch = (index: number) => {
    setValue('research_interests', researchInterests.filter((_, i) => i !== index));
  };

  const addSpecialization = () => {
    if (specializationInput.trim()) {
      setValue('preferred_specializations', [...specializations, specializationInput.trim()]);
      setSpecializationInput('');
    }
  };

  const removeSpecialization = (index: number) => {
    setValue('preferred_specializations', specializations.filter((_, i) => i !== index));
  };

  const addUniversity = () => {
    if (universityInput.trim()) {
      setValue('shortlisted_universities', [...universities, universityInput.trim()]);
      setUniversityInput('');
    }
  };

  const removeUniversity = (index: number) => {
    setValue('shortlisted_universities', universities.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Program Fit & Goals</h2>
        <p className="text-gray-600">
          Help us understand your interests and career aspirations
        </p>
      </div>

      <form className="space-y-8">
        {/* Research Interests */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Lightbulb className="w-4 h-4" />
            Research Interests / Areas of Focus
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={researchInput}
              onChange={(e) => setResearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addResearch())}
              placeholder="e.g., Machine Learning, Artificial Intelligence"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addResearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          {researchInterests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {researchInterests.map((interest, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {interest}
                  <button
                    type="button"
                    onClick={() => removeResearch(index)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Career Goals */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Target className="w-4 h-4" />
            Career Goals
          </label>
          <textarea
            {...register('career_goals')}
            rows={4}
            placeholder="Describe your career aspirations and how this program will help you achieve them..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>

        {/* Preferred Specializations */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Preferred Specializations
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={specializationInput}
              onChange={(e) => setSpecializationInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
              placeholder="e.g., Data Science, Cybersecurity"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addSpecialization}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          {specializations.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {specializations.map((spec, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                >
                  {spec}
                  <button
                    type="button"
                    onClick={() => removeSpecialization(index)}
                    className="hover:text-green-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Shortlisted Universities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Shortlisted Universities (if any)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={universityInput}
              onChange={(e) => setUniversityInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addUniversity())}
              placeholder="e.g., Stanford University, MIT"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addUniversity}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          {universities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {universities.map((uni, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                >
                  {uni}
                  <button
                    type="button"
                    onClick={() => removeUniversity(index)}
                    className="hover:text-purple-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Work Experience */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
            <Briefcase className="w-5 h-5" />
            Work Experience
          </h3>

          <label className="flex items-center gap-3 mb-4 cursor-pointer">
            <input
              type="checkbox"
              {...register('is_working')}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <span className="text-gray-900">I have work experience</span>
          </label>

          {isWorking && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Company Name</label>
                <input
                  type="text"
                  {...register('company_name')}
                  placeholder="Company name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Job Title</label>
                <input
                  type="text"
                  {...register('job_title')}
                  placeholder="Software Engineer, Analyst, etc."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Years of Experience</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('work_years', { valueAsNumber: true })}
                  placeholder="2.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    {...register('work_relevant')}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
                  />
                  <span className="text-sm text-gray-700">Relevant to target program</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Previous Counseling */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('previous_counseling')}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <span className="text-gray-900">I have received study abroad counseling before</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('is_reapplicant')}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <span className="text-gray-900">I am a re-applicant (applied previously)</span>
          </label>
        </div>
      </form>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <p className="text-sm text-green-800">
          💡 <strong>Tip:</strong> Being specific about your goals and interests helps us recommend the best-fit programs for you.
        </p>
      </div>
    </div>
  );
};
