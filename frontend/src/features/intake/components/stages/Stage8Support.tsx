/**
 * Stage 8: Support
 * Identifies areas where the user needs help
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HeartHandshake } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

const stage8Schema = z.object({
  needs_ielts_prep: z.boolean().optional(),
  needs_toefl_prep: z.boolean().optional(),
  needs_gre_prep: z.boolean().optional(),
  needs_gmat_prep: z.boolean().optional(),
  needs_counseling: z.boolean().optional(),
  needs_application_help: z.boolean().optional(),
  needs_visa_guidance: z.boolean().optional(),
});

type Stage8FormData = z.infer<typeof stage8Schema>;

export const Stage8Support: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
  } = useForm<Stage8FormData>({
    resolver: zodResolver(stage8Schema),
    defaultValues: {
      needs_ielts_prep: session?.payload.needs_ielts_prep || false,
      needs_toefl_prep: session?.payload.needs_toefl_prep || false,
      needs_gre_prep: session?.payload.needs_gre_prep || false,
      needs_gmat_prep: session?.payload.needs_gmat_prep || false,
      needs_counseling: session?.payload.needs_counseling || false,
      needs_application_help: session?.payload.needs_application_help || false,
      needs_visa_guidance: session?.payload.needs_visa_guidance || false,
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Support & Guidance</h2>
        <p className="text-gray-600">
          Let us know where you'd like our help and support
        </p>
      </div>

      <form className="space-y-4">
        {/* Test Preparation */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
            Test Preparation Support
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_ielts_prep')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">IELTS Preparation</div>
                <p className="text-sm text-gray-500 mt-1">
                  Study materials, practice tests, and coaching for IELTS
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_toefl_prep')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">TOEFL Preparation</div>
                <p className="text-sm text-gray-500 mt-1">
                  Study materials, practice tests, and coaching for TOEFL
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_gre_prep')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">GRE Preparation</div>
                <p className="text-sm text-gray-500 mt-1">
                  Study materials, practice tests, and coaching for GRE
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_gmat_prep')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">GMAT Preparation</div>
                <p className="text-sm text-gray-500 mt-1">
                  Study materials, practice tests, and coaching for GMAT
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Application Support */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
            <HeartHandshake className="w-5 h-5" />
            Application & Counseling Support
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_counseling')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">University Selection Counseling</div>
                <p className="text-sm text-gray-500 mt-1">
                  Expert guidance on choosing the right universities and programs
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_application_help')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Application Assistance</div>
                <p className="text-sm text-gray-500 mt-1">
                  Help with essays, SOP, LORs, and completing applications
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('needs_visa_guidance')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Visa Guidance</div>
                <p className="text-sm text-gray-500 mt-1">
                  Assistance with visa application, interview prep, and documentation
                </p>
              </div>
            </label>
          </div>
        </div>
      </form>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">🎯 We're Here to Help!</h4>
        <p className="text-sm text-blue-800">
          Our expert counselors and support team will reach out based on your selected needs. We offer personalized
          guidance throughout your study abroad journey - from test prep to visa approval.
        </p>
      </div>
    </div>
  );
};
