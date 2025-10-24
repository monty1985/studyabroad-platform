/**
 * Stage 7: Visa
 * Captures visa-related information and preferences
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plane, FileCheck } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

const stage7Schema = z.object({
  visa_preferences: z.array(z.string()).optional(),
  has_financial_docs: z.boolean().optional(),
  has_health_insurance: z.boolean().optional(),
  has_tb_test: z.boolean().optional(),
  has_aps_certificate: z.boolean().optional(),
});

type Stage7FormData = z.infer<typeof stage7Schema>;

export const Stage7Visa: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
    setValue,
  } = useForm<Stage7FormData>({
    resolver: zodResolver(stage7Schema),
    defaultValues: {
      visa_preferences: session?.payload.visa_preferences || [],
      has_financial_docs: session?.payload.has_financial_docs || false,
      has_health_insurance: session?.payload.has_health_insurance || false,
      has_tb_test: session?.payload.has_tb_test || false,
      has_aps_certificate: session?.payload.has_aps_certificate || false,
    }
  });

  const formValues = watch();
  const visaPreferences = watch('visa_preferences') || [];

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);
    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  const toggleVisaPref = (pref: string) => {
    if (visaPreferences.includes(pref)) {
      setValue('visa_preferences', visaPreferences.filter(p => p !== pref));
    } else {
      setValue('visa_preferences', [...visaPreferences, pref]);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Visa & Travel</h2>
        <p className="text-gray-600">
          Information about visa requirements and travel documents
        </p>
      </div>

      <form className="space-y-6">
        {/* Visa Preferences */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <Plane className="w-4 h-4" />
            Visa Type Preferences (select all that apply)
          </label>
          <div className="space-y-2">
            {[
              { value: 'F1', label: 'F-1 Student Visa (USA)', desc: 'For full-time academic studies in the US' },
              { value: 'Tier4', label: 'Tier 4 Student Visa (UK)', desc: 'For studying in the United Kingdom' },
              { value: 'StudyPermit', label: 'Study Permit (Canada)', desc: 'For studying in Canada' },
              { value: 'Subclass500', label: 'Subclass 500 (Australia)', desc: 'Student visa for Australia' },
              { value: 'StudentVisa', label: 'Student Visa (Germany)', desc: 'For studying in Germany' },
            ].map((visa) => (
              <label
                key={visa.value}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  visaPreferences.includes(visa.value)
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={visaPreferences.includes(visa.value)}
                  onChange={() => toggleVisaPref(visa.value)}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{visa.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{visa.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Document Readiness */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
            <FileCheck className="w-5 h-5" />
            Document Readiness
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('has_financial_docs')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Financial Documents</div>
                <p className="text-sm text-gray-500 mt-1">
                  Bank statements, sponsorship letters, or loan sanction letters showing proof of funds
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('has_health_insurance')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Health Insurance</div>
                <p className="text-sm text-gray-500 mt-1">
                  International health insurance coverage for students
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('has_tb_test')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">TB Test / Medical Examination</div>
                <p className="text-sm text-gray-500 mt-1">
                  Required for UK, Canada, Australia, and some other countries
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('has_aps_certificate')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">APS Certificate</div>
                <p className="text-sm text-gray-500 mt-1">
                  Required for Germany - Academic Evaluation Centre certificate
                </p>
              </div>
            </label>
          </div>
        </div>
      </form>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-medium text-purple-900 mb-2">💡 Visa Tips</h4>
        <ul className="space-y-1 text-sm text-purple-800">
          <li>• Apply for your visa as soon as you receive your admission offer</li>
          <li>• Visa processing times vary by country (typically 2-8 weeks)</li>
          <li>• Most countries require proof of funds covering tuition + 1 year living expenses</li>
          <li>• Book your visa interview appointment early during peak seasons</li>
          <li>• Some countries allow post-study work visas (USA OPT, UK PSW, Canada PGWP)</li>
        </ul>
      </div>
    </div>
  );
};
