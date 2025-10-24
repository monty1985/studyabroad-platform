import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { UserProfile, ProfileUpdate } from '../../../types/profile'

interface Step3Props {
  profile: UserProfile | null
  onComplete: (data: ProfileUpdate) => void
  onPrevious: () => void
  isLoading: boolean
}

interface TestScoresForm {
  // IELTS
  ielts_overall: number | null
  ielts_listening: number | null
  ielts_reading: number | null
  ielts_writing: number | null
  ielts_speaking: number | null
  ielts_test_date: string
  // TOEFL
  toefl_total: number | null
  toefl_reading: number | null
  toefl_listening: number | null
  toefl_speaking: number | null
  toefl_writing: number | null
  toefl_test_date: string
  // PTE
  pte_overall: number | null
  pte_test_date: string
  // GRE
  gre_verbal: number | null
  gre_quant: number | null
  gre_awa: number | null
  gre_total: number | null
  gre_test_date: string
  // GMAT
  gmat_total: number | null
  gmat_test_date: string
}

export default function Step3TestScores({ profile, onComplete, onPrevious, isLoading }: Step3Props) {
  const [englishTest, setEnglishTest] = useState<'none' | 'ielts' | 'toefl' | 'pte'>(
    profile?.ielts_overall ? 'ielts' :
    profile?.toefl_total ? 'toefl' :
    profile?.pte_overall ? 'pte' :
    'none'
  )

  const [gradTest, setGradTest] = useState<'none' | 'gre' | 'gmat'>(
    profile?.gre_total ? 'gre' :
    profile?.gmat_total ? 'gmat' :
    'none'
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TestScoresForm>({
    defaultValues: {
      ielts_overall: profile?.ielts_overall || null,
      ielts_listening: profile?.ielts_listening || null,
      ielts_reading: profile?.ielts_reading || null,
      ielts_writing: profile?.ielts_writing || null,
      ielts_speaking: profile?.ielts_speaking || null,
      ielts_test_date: profile?.ielts_test_date || '',
      toefl_total: profile?.toefl_total || null,
      toefl_reading: profile?.toefl_reading || null,
      toefl_listening: profile?.toefl_listening || null,
      toefl_speaking: profile?.toefl_speaking || null,
      toefl_writing: profile?.toefl_writing || null,
      toefl_test_date: profile?.toefl_test_date || '',
      pte_overall: profile?.pte_overall || null,
      pte_test_date: profile?.pte_test_date || '',
      gre_verbal: profile?.gre_verbal || null,
      gre_quant: profile?.gre_quant || null,
      gre_awa: profile?.gre_awa || null,
      gre_total: profile?.gre_total || null,
      gre_test_date: profile?.gre_test_date || '',
      gmat_total: profile?.gmat_total || null,
      gmat_test_date: profile?.gmat_test_date || '',
    },
  })

  const onSubmit = (data: TestScoresForm) => {
    // Clear fields for tests not selected
    const formattedData: any = {}

    // Only include selected English test
    if (englishTest === 'ielts') {
      formattedData.ielts_overall = data.ielts_overall ? Number(data.ielts_overall) : null
      formattedData.ielts_listening = data.ielts_listening ? Number(data.ielts_listening) : null
      formattedData.ielts_reading = data.ielts_reading ? Number(data.ielts_reading) : null
      formattedData.ielts_writing = data.ielts_writing ? Number(data.ielts_writing) : null
      formattedData.ielts_speaking = data.ielts_speaking ? Number(data.ielts_speaking) : null
      formattedData.ielts_test_date = data.ielts_test_date || null
    } else if (englishTest === 'toefl') {
      formattedData.toefl_total = data.toefl_total ? Number(data.toefl_total) : null
      formattedData.toefl_reading = data.toefl_reading ? Number(data.toefl_reading) : null
      formattedData.toefl_listening = data.toefl_listening ? Number(data.toefl_listening) : null
      formattedData.toefl_speaking = data.toefl_speaking ? Number(data.toefl_speaking) : null
      formattedData.toefl_writing = data.toefl_writing ? Number(data.toefl_writing) : null
      formattedData.toefl_test_date = data.toefl_test_date || null
    } else if (englishTest === 'pte') {
      formattedData.pte_overall = data.pte_overall ? Number(data.pte_overall) : null
      formattedData.pte_test_date = data.pte_test_date || null
    }

    // Only include selected grad test
    if (gradTest === 'gre') {
      formattedData.gre_verbal = data.gre_verbal ? Number(data.gre_verbal) : null
      formattedData.gre_quant = data.gre_quant ? Number(data.gre_quant) : null
      formattedData.gre_awa = data.gre_awa ? Number(data.gre_awa) : null
      formattedData.gre_total = data.gre_total ? Number(data.gre_total) : null
      formattedData.gre_test_date = data.gre_test_date || null
    } else if (gradTest === 'gmat') {
      formattedData.gmat_total = data.gmat_total ? Number(data.gmat_total) : null
      formattedData.gmat_test_date = data.gmat_test_date || null
    }

    onComplete(formattedData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Test Scores</h2>
          <p className="text-gray-600">Share your standardized test scores (you can skip if not taken yet)</p>
        </div>

        {/* English Proficiency Test */}
        <div className="border-l-4 border-blue-500 pl-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">English Proficiency Test</h3>

          {/* Test Type Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Which test have you taken?
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEnglishTest('ielts')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  englishTest === 'ielts'
                    ? 'bg-[#FF8C42] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                IELTS
              </button>
              <button
                type="button"
                onClick={() => setEnglishTest('toefl')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  englishTest === 'toefl'
                    ? 'bg-[#FF8C42] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                TOEFL
              </button>
              <button
                type="button"
                onClick={() => setEnglishTest('pte')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  englishTest === 'pte'
                    ? 'bg-[#FF8C42] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                PTE
              </button>
              <button
                type="button"
                onClick={() => setEnglishTest('none')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  englishTest === 'none'
                    ? 'bg-gray-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Not taken yet
              </button>
            </div>
          </div>

          {/* IELTS Fields */}
          {englishTest === 'ielts' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Overall</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    {...register('ielts_overall', {
                      min: { value: 0, message: '0-9' },
                      max: { value: 9, message: '0-9' },
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Listening</label>
                  <input type="number" step="0.5" min="0" max="9" {...register('ielts_listening')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reading</label>
                  <input type="number" step="0.5" min="0" max="9" {...register('ielts_reading')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Writing</label>
                  <input type="number" step="0.5" min="0" max="9" {...register('ielts_writing')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Speaking</label>
                  <input type="number" step="0.5" min="0" max="9" {...register('ielts_speaking')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Test Date</label>
                <input type="date" {...register('ielts_test_date')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
              </div>
            </div>
          )}

          {/* TOEFL Fields */}
          {englishTest === 'toefl' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    {...register('toefl_total', {
                      min: { value: 0, message: '0-120' },
                      max: { value: 120, message: '0-120' },
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reading</label>
                  <input type="number" min="0" max="30" {...register('toefl_reading')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Listening</label>
                  <input type="number" min="0" max="30" {...register('toefl_listening')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Speaking</label>
                  <input type="number" min="0" max="30" {...register('toefl_speaking')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Writing</label>
                  <input type="number" min="0" max="30" {...register('toefl_writing')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Test Date</label>
                <input type="date" {...register('toefl_test_date')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
              </div>
            </div>
          )}

          {/* PTE Fields */}
          {englishTest === 'pte' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Overall Score</label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    {...register('pte_overall', {
                      min: { value: 10, message: '10-90' },
                      max: { value: 90, message: '10-90' },
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Test Date</label>
                  <input type="date" {...register('pte_test_date')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Graduate Test (GRE/GMAT) */}
        <div className="border-l-4 border-purple-500 pl-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Graduate Entrance Test (Optional)</h3>

          {/* Test Type Selector */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Which test have you taken?
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setGradTest('gre')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  gradTest === 'gre'
                    ? 'bg-[#FF8C42] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                GRE
              </button>
              <button
                type="button"
                onClick={() => setGradTest('gmat')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  gradTest === 'gmat'
                    ? 'bg-[#FF8C42] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                GMAT
              </button>
              <button
                type="button"
                onClick={() => setGradTest('none')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  gradTest === 'none'
                    ? 'bg-gray-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Not taken / Not required
              </button>
            </div>
          </div>

          {/* GRE Fields */}
          {gradTest === 'gre' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Verbal (130-170)</label>
                  <input type="number" min="130" max="170" {...register('gre_verbal')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quant (130-170)</label>
                  <input type="number" min="130" max="170" {...register('gre_quant')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">AWA (0-6)</label>
                  <input type="number" step="0.5" min="0" max="6" {...register('gre_awa')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total (260-340)</label>
                  <input type="number" min="260" max="340" {...register('gre_total')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Test Date</label>
                <input type="date" {...register('gre_test_date')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
              </div>
            </div>
          )}

          {/* GMAT Fields */}
          {gradTest === 'gmat' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total Score (200-800)</label>
                  <input
                    type="number"
                    min="200"
                    max="800"
                    {...register('gmat_total', {
                      min: { value: 200, message: '200-800' },
                      max: { value: 800, message: '200-800' },
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Test Date</label>
                  <input type="date" {...register('gmat_test_date')} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onPrevious}
            disabled={isLoading}
            className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-3 bg-[#FF8C42] hover:bg-[#FF7B2E] text-white rounded-lg font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                Next
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
