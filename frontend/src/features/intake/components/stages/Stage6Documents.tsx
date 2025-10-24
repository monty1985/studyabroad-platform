/**
 * Stage 6: Documents
 * Tracks document readiness for applications
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileText, CheckCircle2 } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

const stage6Schema = z.object({
  has_passport: z.boolean().optional(),
  passport_number: z.string().optional(),
  passport_expiry: z.string().optional(),
  has_transcripts: z.boolean().optional(),
  has_lor_writers: z.boolean().optional(),
  lor_writers_count: z.number().min(0).max(10).optional(),
  has_sop_draft: z.boolean().optional(),
});

type Stage6FormData = z.infer<typeof stage6Schema>;

export const Stage6Documents: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
    formState: { errors }
  } = useForm<Stage6FormData>({
    resolver: zodResolver(stage6Schema),
    defaultValues: {
      has_passport: session?.payload.has_passport || false,
      passport_number: session?.payload.passport_number,
      passport_expiry: session?.payload.passport_expiry,
      has_transcripts: session?.payload.has_transcripts || false,
      has_lor_writers: session?.payload.has_lor_writers || false,
      lor_writers_count: session?.payload.lor_writers_count || 0,
      has_sop_draft: session?.payload.has_sop_draft || false,
    }
  });

  const formValues = watch();
  const hasPassport = watch('has_passport');
  const hasLorWriters = watch('has_lor_writers');

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);
    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Document Readiness</h2>
        <p className="text-gray-600">
          Let us know what documents you already have prepared
        </p>
      </div>

      <form className="space-y-6">
        {/* Passport */}
        <div className="border border-gray-200 rounded-lg p-6">
          <label className="flex items-start gap-3 cursor-pointer mb-4">
            <input
              type="checkbox"
              {...register('has_passport')}
              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="font-medium text-gray-900">I have a valid passport</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Required for all international applications
              </p>
            </div>
          </label>

          {hasPassport && (
            <div className="grid grid-cols-2 gap-4 mt-4 ml-7">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Passport Number</label>
                <input
                  type="text"
                  {...register('passport_number')}
                  placeholder="A1234567"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Expiry Date</label>
                <input
                  type="date"
                  {...register('passport_expiry')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                <p className="mt-1 text-xs text-gray-500">Must be valid for at least 6 months after entry</p>
              </div>
            </div>
          )}
        </div>

        {/* Academic Transcripts */}
        <div className="border border-gray-200 rounded-lg p-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('has_transcripts')}
              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="font-medium text-gray-900">Official Transcripts</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                From all previous institutions (10th, 12th, UG, PG)
              </p>
            </div>
          </label>
        </div>

        {/* Letters of Recommendation */}
        <div className="border border-gray-200 rounded-lg p-6">
          <label className="flex items-start gap-3 cursor-pointer mb-4">
            <input
              type="checkbox"
              {...register('has_lor_writers')}
              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="font-medium text-gray-900">Letters of Recommendation (LORs)</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Have you identified professors/supervisors who can write LORs?
              </p>
            </div>
          </label>

          {hasLorWriters && (
            <div className="ml-7">
              <label className="block text-sm text-gray-700 mb-2">How many LOR writers have you identified?</label>
              <input
                type="number"
                {...register('lor_writers_count', { valueAsNumber: true })}
                placeholder="3"
                className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">Most programs require 2-3 LORs</p>
            </div>
          )}
        </div>

        {/* Statement of Purpose */}
        <div className="border border-gray-200 rounded-lg p-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('has_sop_draft')}
              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="font-medium text-gray-900">Statement of Purpose (SOP) Draft</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Have you started drafting your SOP?
              </p>
            </div>
          </label>
        </div>
      </form>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-900 mb-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Document Checklist
        </h4>
        <ul className="space-y-1 text-sm text-yellow-800">
          <li>• Passport (valid for at least 6 months after intended entry)</li>
          <li>• Official transcripts from all institutions</li>
          <li>• 2-3 Letters of Recommendation</li>
          <li>• Statement of Purpose</li>
          <li>• Resume/CV</li>
          <li>• English proficiency test scores (IELTS/TOEFL)</li>
          <li>• Graduate admission test scores (GRE/GMAT, if applicable)</li>
        </ul>
      </div>
    </div>
  );
};
