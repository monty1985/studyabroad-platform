/**
 * Stage 4: Academics & Test Scores
 * Captures educational background and standardized test scores
 * Fields are conditional based on target degree level from Stage 1
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, Award, Globe2 } from 'lucide-react';
import { useIntakeStore } from '../../store/intakeStore';

// Zod validation schema
const stage4Schema = z.object({
  // 12th grade (for Bachelors applicants)
  twelfth_board: z.string().optional(),
  twelfth_stream: z.string().optional(),
  twelfth_year: z.number().min(2000).max(2030).optional(),
  twelfth_percentage: z.number().min(0).max(100).optional(),

  // 10th grade (optional)
  tenth_board: z.string().optional(),
  tenth_year: z.number().min(2000).max(2030).optional(),
  tenth_percentage: z.number().min(0).max(100).optional(),

  // Undergraduate (for Masters/PhD)
  ug_degree: z.string().optional(),
  ug_specialization: z.string().optional(),
  ug_university: z.string().optional(),
  ug_year_of_completion: z.number().min(2000).max(2030).optional(),
  ug_gpa: z.number().min(0).max(10).optional(),
  ug_gpa_scale: z.enum(['4.0', '10.0']).optional(),
  ug_backlogs: z.number().min(0).optional(),
  ug_gap_years: z.number().min(0).optional(),

  // Postgraduate (for PhD)
  pg_degree: z.string().optional(),
  pg_specialization: z.string().optional(),
  pg_university: z.string().optional(),
  pg_year_of_completion: z.number().min(2000).max(2030).optional(),
  pg_gpa: z.number().min(0).max(10).optional(),
  pg_gpa_scale: z.enum(['4.0', '10.0']).optional(),

  // English proficiency tests
  ielts_overall: z.number().min(0).max(9).optional(),
  ielts_listening: z.number().min(0).max(9).optional(),
  ielts_reading: z.number().min(0).max(9).optional(),
  ielts_writing: z.number().min(0).max(9).optional(),
  ielts_speaking: z.number().min(0).max(9).optional(),
  ielts_test_date: z.string().optional(),

  toefl_total: z.number().min(0).max(120).optional(),
  toefl_reading: z.number().min(0).max(30).optional(),
  toefl_listening: z.number().min(0).max(30).optional(),
  toefl_speaking: z.number().min(0).max(30).optional(),
  toefl_writing: z.number().min(0).max(30).optional(),
  toefl_test_date: z.string().optional(),

  pte_overall: z.number().min(0).max(90).optional(),
  pte_test_date: z.string().optional(),

  // Graduate admission tests
  gre_verbal: z.number().min(130).max(170).optional(),
  gre_quant: z.number().min(130).max(170).optional(),
  gre_awa: z.number().min(0).max(6).optional(),
  gre_total: z.number().min(260).max(340).optional(),
  gre_test_date: z.string().optional(),

  gmat_total: z.number().min(200).max(800).optional(),
  gmat_test_date: z.string().optional(),
});

type Stage4FormData = z.infer<typeof stage4Schema>;

export const Stage4Academics: React.FC = () => {
  const { session, updatePayload } = useIntakeStore();
  const degreeLevel = session?.payload.target_degree_level;

  const {
    register,
    watch,
    formState: { errors }
  } = useForm<Stage4FormData>({
    resolver: zodResolver(stage4Schema),
    defaultValues: {
      twelfth_board: session?.payload.twelfth_board,
      twelfth_stream: session?.payload.twelfth_stream,
      twelfth_year: session?.payload.twelfth_year,
      twelfth_percentage: session?.payload.twelfth_percentage,
      tenth_board: session?.payload.tenth_board,
      tenth_year: session?.payload.tenth_year,
      tenth_percentage: session?.payload.tenth_percentage,
      ug_degree: session?.payload.ug_degree,
      ug_specialization: session?.payload.ug_specialization,
      ug_university: session?.payload.ug_university,
      ug_year_of_completion: session?.payload.ug_year_of_completion,
      ug_gpa: session?.payload.ug_gpa,
      ug_gpa_scale: session?.payload.ug_gpa_scale || '10.0',
      ug_backlogs: session?.payload.ug_backlogs || 0,
      ug_gap_years: session?.payload.ug_gap_years || 0,
      pg_degree: session?.payload.pg_degree,
      pg_specialization: session?.payload.pg_specialization,
      pg_university: session?.payload.pg_university,
      pg_year_of_completion: session?.payload.pg_year_of_completion,
      pg_gpa: session?.payload.pg_gpa,
      pg_gpa_scale: session?.payload.pg_gpa_scale || '10.0',
      ielts_overall: session?.payload.ielts_overall,
      ielts_listening: session?.payload.ielts_listening,
      ielts_reading: session?.payload.ielts_reading,
      ielts_writing: session?.payload.ielts_writing,
      ielts_speaking: session?.payload.ielts_speaking,
      ielts_test_date: session?.payload.ielts_test_date,
      toefl_total: session?.payload.toefl_total,
      toefl_reading: session?.payload.toefl_reading,
      toefl_listening: session?.payload.toefl_listening,
      toefl_speaking: session?.payload.toefl_speaking,
      toefl_writing: session?.payload.toefl_writing,
      toefl_test_date: session?.payload.toefl_test_date,
      pte_overall: session?.payload.pte_overall,
      pte_test_date: session?.payload.pte_test_date,
      gre_verbal: session?.payload.gre_verbal,
      gre_quant: session?.payload.gre_quant,
      gre_awa: session?.payload.gre_awa,
      gre_total: session?.payload.gre_total,
      gre_test_date: session?.payload.gre_test_date,
      gmat_total: session?.payload.gmat_total,
      gmat_test_date: session?.payload.gmat_test_date,
    }
  });

  // Watch form values for auto-save
  const formValues = watch();

  useEffect(() => {
    const timer = setTimeout(() => {
      updatePayload(formValues);
    }, 500);

    return () => clearTimeout(timer);
  }, [formValues, updatePayload]);

  const showTwelfthGrade = degreeLevel === 'Bachelors';
  const showUG = degreeLevel === 'Masters' || degreeLevel === 'PhD';
  const showPG = degreeLevel === 'PhD';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Academic Background
        </h2>
        <p className="text-gray-600">
          Tell us about your educational qualifications and test scores
        </p>
      </div>

      <form className="space-y-8">
        {/* 12th Grade (for Bachelors) */}
        {showTwelfthGrade && (
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
              <GraduationCap className="w-5 h-5" />
              12th Grade / Higher Secondary
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Board</label>
                <select
                  {...register('twelfth_board')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="">Select board</option>
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="State Board">State Board</option>
                  <option value="IB">IB (International Baccalaureate)</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stream</label>
                <select
                  {...register('twelfth_stream')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="">Select stream</option>
                  <option value="Science">Science</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Arts">Arts</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year of Completion</label>
                <input
                  type="number"
                  {...register('twelfth_year', { valueAsNumber: true })}
                  placeholder="2020"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Percentage / CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('twelfth_percentage', { valueAsNumber: true })}
                  placeholder="85.5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
                {errors.twelfth_percentage && (
                  <p className="mt-1 text-sm text-red-600">{errors.twelfth_percentage.message}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Undergraduate (for Masters/PhD) */}
        {showUG && (
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
              <GraduationCap className="w-5 h-5" />
              Undergraduate / Bachelor's Degree
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                <input
                  type="text"
                  {...register('ug_degree')}
                  placeholder="B.Tech, B.E., B.Sc, etc."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                <input
                  type="text"
                  {...register('ug_specialization')}
                  placeholder="Computer Science, Mechanical, etc."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">University</label>
                <input
                  type="text"
                  {...register('ug_university')}
                  placeholder="University name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year of Completion</label>
                <input
                  type="number"
                  {...register('ug_year_of_completion', { valueAsNumber: true })}
                  placeholder="2022"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GPA Scale</label>
                <select
                  {...register('ug_gpa_scale')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="10.0">10.0 Scale</option>
                  <option value="4.0">4.0 Scale</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CGPA / GPA</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('ug_gpa', { valueAsNumber: true })}
                  placeholder="8.5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Backlogs</label>
                <input
                  type="number"
                  {...register('ug_backlogs', { valueAsNumber: true })}
                  placeholder="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gap Years (if any)</label>
                <input
                  type="number"
                  {...register('ug_gap_years', { valueAsNumber: true })}
                  placeholder="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {/* Postgraduate (for PhD) */}
        {showPG && (
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
              <GraduationCap className="w-5 h-5" />
              Postgraduate / Master's Degree
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                <input
                  type="text"
                  {...register('pg_degree')}
                  placeholder="M.Tech, M.Sc, MBA, etc."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                <input
                  type="text"
                  {...register('pg_specialization')}
                  placeholder="Specialization"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">University</label>
                <input
                  type="text"
                  {...register('pg_university')}
                  placeholder="University name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year of Completion</label>
                <input
                  type="number"
                  {...register('pg_year_of_completion', { valueAsNumber: true })}
                  placeholder="2024"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GPA Scale</label>
                <select
                  {...register('pg_gpa_scale')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="10.0">10.0 Scale</option>
                  <option value="4.0">4.0 Scale</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">CGPA / GPA</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('pg_gpa', { valueAsNumber: true })}
                  placeholder="8.5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {/* English Proficiency Tests */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
            <Globe2 className="w-5 h-5" />
            English Proficiency Tests
          </h3>

          {/* IELTS */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">IELTS (Optional)</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Overall Band</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('ielts_overall', { valueAsNumber: true })}
                  placeholder="7.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Listening</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('ielts_listening', { valueAsNumber: true })}
                  placeholder="8.0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Reading</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('ielts_reading', { valueAsNumber: true })}
                  placeholder="7.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Writing</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('ielts_writing', { valueAsNumber: true })}
                  placeholder="7.0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Speaking</label>
                <input
                  type="number"
                  step="0.5"
                  {...register('ielts_speaking', { valueAsNumber: true })}
                  placeholder="7.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Test Date</label>
                <input
                  type="date"
                  {...register('ielts_test_date')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* TOEFL */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">TOEFL (Optional)</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Total Score</label>
                <input
                  type="number"
                  {...register('toefl_total', { valueAsNumber: true })}
                  placeholder="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Reading</label>
                <input
                  type="number"
                  {...register('toefl_reading', { valueAsNumber: true })}
                  placeholder="25"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Listening</label>
                <input
                  type="number"
                  {...register('toefl_listening', { valueAsNumber: true })}
                  placeholder="26"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Speaking</label>
                <input
                  type="number"
                  {...register('toefl_speaking', { valueAsNumber: true })}
                  placeholder="24"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Writing</label>
                <input
                  type="number"
                  {...register('toefl_writing', { valueAsNumber: true })}
                  placeholder="25"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Test Date</label>
                <input
                  type="date"
                  {...register('toefl_test_date')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* PTE */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">PTE Academic (Optional)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Overall Score</label>
                <input
                  type="number"
                  {...register('pte_overall', { valueAsNumber: true })}
                  placeholder="65"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Test Date</label>
                <input
                  type="date"
                  {...register('pte_test_date')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Graduate Admission Tests */}
        {(degreeLevel === 'Masters' || degreeLevel === 'PhD') && (
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4">
              <Award className="w-5 h-5" />
              Graduate Admission Tests
            </h3>

            {/* GRE */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">GRE (Optional)</h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Verbal (130-170)</label>
                  <input
                    type="number"
                    {...register('gre_verbal', { valueAsNumber: true })}
                    placeholder="160"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Quant (130-170)</label>
                  <input
                    type="number"
                    {...register('gre_quant', { valueAsNumber: true })}
                    placeholder="165"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">AWA (0-6)</label>
                  <input
                    type="number"
                    step="0.5"
                    {...register('gre_awa', { valueAsNumber: true })}
                    placeholder="4.5"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Total (260-340)</label>
                  <input
                    type="number"
                    {...register('gre_total', { valueAsNumber: true })}
                    placeholder="325"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-gray-600 mb-2">Test Date</label>
                  <input
                    type="date"
                    {...register('gre_test_date')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* GMAT */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">GMAT (Optional)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Total Score (200-800)</label>
                  <input
                    type="number"
                    {...register('gmat_total', { valueAsNumber: true })}
                    placeholder="650"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Test Date</label>
                  <input
                    type="date"
                    {...register('gmat_test_date')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Helper Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 <strong>Tip:</strong> Fill in as much as you can. Test scores are optional but help us give better recommendations.
          All data is auto-saved as you type.
        </p>
      </div>
    </div>
  );
};
