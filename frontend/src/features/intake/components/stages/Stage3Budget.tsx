/**
 * Stage 3: Budget
 * Captures budget range, scholarship interest, and loan information
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DollarSign, Banknote, GraduationCap } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

// Zod validation schema
const stage3Schema = z.object({
  budget_min: z.number().min(0).optional(),
  budget_max: z.number().min(0).optional(),
  scholarship_interest: z.boolean().optional(),
  loan_required: z.boolean().optional(),
  has_savings: z.boolean().optional(),
  loan_approved: z.boolean().optional()
}).refine((data) => {
  if (data.budget_min && data.budget_max) {
    return data.budget_max >= data.budget_min;
  }
  return true;
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budget_max']
});

type Stage3FormData = z.infer<typeof stage3Schema>;

export const Stage3Budget: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();

  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Stage3FormData>({
    resolver: zodResolver(stage3Schema),
    defaultValues: {
      budget_min: session?.payload.budget_min,
      budget_max: session?.payload.budget_max,
      scholarship_interest: session?.payload.scholarship_interest || false,
      loan_required: session?.payload.loan_required || false,
      has_savings: session?.payload.has_savings || false,
      loan_approved: session?.payload.loan_approved || false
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

  const budgetMax = watch('budget_max');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Financial Planning
        </h2>
        <p className="text-gray-600">
          Understanding your budget helps us recommend programs and funding options
        </p>
      </div>

      <form className="space-y-8">
        {/* Budget Range */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <DollarSign className="w-4 h-4" />
            What's your budget range for annual tuition + living expenses? (USD)
          </label>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-2">Minimum Budget</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  {...register('budget_min', { valueAsNumber: true })}
                  placeholder="20,000"
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">Maximum Budget</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  {...register('budget_max', { valueAsNumber: true })}
                  placeholder="60,000"
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              {errors.budget_max && (
                <p className="mt-1 text-sm text-red-600">{errors.budget_max.message}</p>
              )}
            </div>
          </div>

          {/* Budget estimate helper */}
          {budgetMax && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Your budget of ${budgetMax.toLocaleString()}/year</strong> is suitable for:
              </p>
              <ul className="mt-2 space-y-1 text-sm text-gray-600">
                {budgetMax >= 60000 && <li>✓ Top US universities (most expensive)</li>}
                {budgetMax >= 40000 && <li>✓ UK universities</li>}
                {budgetMax >= 35000 && <li>✓ Canadian universities</li>}
                {budgetMax >= 15000 && <li>✓ German universities (tuition often free!)</li>}
                {budgetMax < 15000 && <li>⚠️ Budget may be tight. Consider scholarships or Europe.</li>}
              </ul>
            </div>
          )}
        </div>

        {/* Funding Options */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4">
            <GraduationCap className="w-4 h-4" />
            Funding Sources (select all that apply)
          </label>

          <div className="space-y-3">
            {/* Scholarship Interest */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('scholarship_interest')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Interested in Scholarships</div>
                <div className="text-sm text-gray-500 mt-1">
                  Merit-based, need-based, or specific program scholarships
                </div>
              </div>
            </label>

            {/* Has Savings */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('has_savings')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Have Personal/Family Savings</div>
                <div className="text-sm text-gray-500 mt-1">
                  Savings dedicated for education expenses
                </div>
              </div>
            </label>

            {/* Loan Required */}
            <label className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                {...register('loan_required')}
                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
              />
              <div className="flex-1">
                <div className="font-medium text-gray-900">Need Education Loan</div>
                <div className="text-sm text-gray-500 mt-1">
                  Bank loans or private student loans
                </div>
              </div>
            </label>

            {/* Loan Approved (conditional) */}
            {watch('loan_required') && (
              <label className="flex items-start gap-3 p-4 border border-blue-200 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 ml-8">
                <input
                  type="checkbox"
                  {...register('loan_approved')}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
                />
                <div className="flex-1">
                  <div className="font-medium text-blue-900">Loan Pre-Approved/In Process</div>
                  <div className="text-sm text-blue-700 mt-1">
                    Have you already started the loan application process?
                  </div>
                </div>
              </label>
            )}
          </div>
        </div>
      </form>

      {/* Financial Aid Info */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-900 mb-2 flex items-center gap-2">
          <Banknote className="w-4 h-4" />
          Financial Aid Tips
        </h4>
        <ul className="space-y-1 text-sm text-green-800">
          <li>• Many US universities offer merit scholarships to international students</li>
          <li>• German public universities have very low/no tuition fees</li>
          <li>• Canadian universities often cheaper than US counterparts</li>
          <li>• Graduate students (Masters/PhD) often receive assistantships</li>
          <li>• Indian banks offer education loans up to ₹1.5 Cr for top universities</li>
        </ul>
      </div>
    </div>
  );
};
