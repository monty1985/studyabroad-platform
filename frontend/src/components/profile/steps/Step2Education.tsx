import { useForm } from 'react-hook-form'
import type { UserProfile, ProfileUpdate } from '../../../types/profile'

interface Step2Props {
  profile: UserProfile | null
  onComplete: (data: ProfileUpdate) => void
  onPrevious: () => void
  isLoading: boolean
}

interface EducationForm {
  // 10th Standard
  tenth_board: string
  tenth_year: number | null
  tenth_percentage: number | null

  // 12th Standard
  twelfth_board: string
  twelfth_stream: string
  twelfth_year: number | null
  twelfth_percentage: number | null

  // Undergraduate
  ug_degree: string
  ug_specialization: string
  ug_university: string
  ug_year_of_completion: number | null
  ug_gpa: number | null
  ug_backlogs: number
  ug_gap_years: number
}

export default function Step2Education({ profile, onComplete, onPrevious, isLoading }: Step2Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EducationForm>({
    defaultValues: {
      tenth_board: profile?.tenth_board || '',
      tenth_year: profile?.tenth_year || null,
      tenth_percentage: profile?.tenth_percentage || null,
      twelfth_board: profile?.twelfth_board || '',
      twelfth_stream: profile?.twelfth_stream || '',
      twelfth_year: profile?.twelfth_year || null,
      twelfth_percentage: profile?.twelfth_percentage || null,
      ug_degree: profile?.ug_degree || '',
      ug_specialization: profile?.ug_specialization || '',
      ug_university: profile?.ug_university || '',
      ug_year_of_completion: profile?.ug_year_of_completion || null,
      ug_gpa: profile?.ug_gpa || null,
      ug_backlogs: profile?.ug_backlogs || 0,
      ug_gap_years: profile?.ug_gap_years || 0,
    },
  })

  const onSubmit = (data: EducationForm) => {
    // Convert string numbers to actual numbers
    const formattedData = {
      ...data,
      tenth_year: data.tenth_year ? Number(data.tenth_year) : null,
      tenth_percentage: data.tenth_percentage ? Number(data.tenth_percentage) : null,
      twelfth_year: data.twelfth_year ? Number(data.twelfth_year) : null,
      twelfth_percentage: data.twelfth_percentage ? Number(data.twelfth_percentage) : null,
      ug_year_of_completion: data.ug_year_of_completion ? Number(data.ug_year_of_completion) : null,
      ug_gpa: data.ug_gpa ? Number(data.ug_gpa) : null,
      ug_backlogs: Number(data.ug_backlogs),
      ug_gap_years: Number(data.ug_gap_years),
    }
    onComplete(formattedData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Educational Background</h2>
          <p className="text-gray-600">Tell us about your academic journey</p>
        </div>

        {/* 10th Standard */}
        <div className="border-l-4 border-blue-500 pl-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">10th Standard</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Board
              </label>
              <select
                {...register('tenth_board')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              >
                <option value="">Select Board</option>
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="State">State Board</option>
                <option value="IB">IB</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year of Completion
              </label>
              <input
                type="number"
                min="1990"
                max={new Date().getFullYear()}
                {...register('tenth_year', {
                  min: { value: 1990, message: 'Year must be after 1990' },
                  max: { value: new Date().getFullYear(), message: 'Year cannot be in the future' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.tenth_year && (
                <p className="text-red-500 text-sm mt-1">{errors.tenth_year.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Percentage
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                {...register('tenth_percentage', {
                  min: { value: 0, message: 'Percentage must be 0-100' },
                  max: { value: 100, message: 'Percentage must be 0-100' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.tenth_percentage && (
                <p className="text-red-500 text-sm mt-1">{errors.tenth_percentage.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* 12th Standard */}
        <div className="border-l-4 border-green-500 pl-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">12th Standard / Diploma</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Board
              </label>
              <select
                {...register('twelfth_board')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              >
                <option value="">Select Board</option>
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="State">State Board</option>
                <option value="IB">IB</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stream
              </label>
              <select
                {...register('twelfth_stream')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              >
                <option value="">Select Stream</option>
                <option value="Science">Science</option>
                <option value="Commerce">Commerce</option>
                <option value="Arts">Arts</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year of Completion
              </label>
              <input
                type="number"
                min="1990"
                max={new Date().getFullYear() + 5}
                {...register('twelfth_year', {
                  min: { value: 1990, message: 'Year must be after 1990' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Percentage
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                {...register('twelfth_percentage', {
                  min: { value: 0, message: 'Percentage must be 0-100' },
                  max: { value: 100, message: 'Percentage must be 0-100' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Undergraduate */}
        <div className="border-l-4 border-orange-500 pl-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Undergraduate Degree <span className="text-red-500">*</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Degree <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., BTech, BE, BSc"
                {...register('ug_degree', { required: 'Degree is required' })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.ug_degree && (
                <p className="text-red-500 text-sm mt-1">{errors.ug_degree.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Computer Science"
                {...register('ug_specialization', { required: 'Specialization is required' })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.ug_specialization && (
                <p className="text-red-500 text-sm mt-1">{errors.ug_specialization.message}</p>
              )}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              University/College <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., VTU, Mumbai University"
              {...register('ug_university', { required: 'University is required' })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
            />
            {errors.ug_university && (
              <p className="text-red-500 text-sm mt-1">{errors.ug_university.message}</p>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year of Completion <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1990"
                max={new Date().getFullYear() + 5}
                {...register('ug_year_of_completion', {
                  required: 'Year is required',
                  min: { value: 1990, message: 'Invalid year' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.ug_year_of_completion && (
                <p className="text-red-500 text-sm mt-1">{errors.ug_year_of_completion.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GPA (out of 10) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                {...register('ug_gpa', {
                  required: 'GPA is required',
                  min: { value: 0, message: 'GPA must be 0-10' },
                  max: { value: 10, message: 'GPA must be 0-10' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
              {errors.ug_gpa && (
                <p className="text-red-500 text-sm mt-1">{errors.ug_gpa.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Backlogs
              </label>
              <input
                type="number"
                min="0"
                {...register('ug_backlogs', {
                  min: { value: 0, message: 'Cannot be negative' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gap Years
              </label>
              <input
                type="number"
                min="0"
                {...register('ug_gap_years', {
                  min: { value: 0, message: 'Cannot be negative' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
          </div>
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
