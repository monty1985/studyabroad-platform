import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import type { UserProfile, ProfileUpdate } from '../../../types/profile'

interface Step4Props {
  profile: UserProfile | null
  onComplete: (data: ProfileUpdate) => void
  onPrevious: () => void
  isLoading: boolean
}

interface PreferencesForm {
  target_degree_level: string
  target_countries: string[]
  target_programs: string[]
  preferred_intake: string
  budget_min: number | null
  budget_max: number | null
  scholarship_interest: boolean
  loan_required: boolean
}

const COUNTRIES = [
  'USA', 'Canada', 'UK', 'Australia', 'Germany', 'France', 'Ireland',
  'Netherlands', 'Singapore', 'New Zealand', 'Switzerland', 'Sweden'
]

const PROGRAMS = [
  'Computer Science', 'Data Science', 'Artificial Intelligence', 'Business Analytics',
  'MBA', 'Finance', 'Marketing', 'Mechanical Engineering', 'Electrical Engineering',
  'Civil Engineering', 'Biotechnology', 'Medicine', 'Law', 'Design', 'Other'
]

export default function Step4Preferences({ profile, onComplete, onPrevious, isLoading }: Step4Props) {
  const [selectedCountries, setSelectedCountries] = useState<string[]>(profile?.target_countries || [])
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>(profile?.target_programs || [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<PreferencesForm>({
    defaultValues: {
      target_degree_level: profile?.target_degree_level || '',
      target_countries: profile?.target_countries || [],
      target_programs: profile?.target_programs || [],
      preferred_intake: profile?.preferred_intake || '',
      budget_min: profile?.budget_min || null,
      budget_max: profile?.budget_max || null,
      scholarship_interest: profile?.scholarship_interest || false,
      loan_required: profile?.loan_required || false,
    },
  })

  const toggleCountry = (country: string) => {
    setSelectedCountries(prev =>
      prev.includes(country)
        ? prev.filter(c => c !== country)
        : [...prev, country]
    )
  }

  const toggleProgram = (program: string) => {
    setSelectedPrograms(prev =>
      prev.includes(program)
        ? prev.filter(p => p !== program)
        : [...prev, program]
    )
  }

  const onSubmit = (data: PreferencesForm) => {
    const formattedData = {
      ...data,
      target_countries: selectedCountries,
      target_programs: selectedPrograms,
      budget_min: data.budget_min ? Number(data.budget_min) : null,
      budget_max: data.budget_max ? Number(data.budget_max) : null,
    }
    onComplete(formattedData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Study Preferences</h2>
          <p className="text-gray-600">Help us personalize your recommendations</p>
        </div>

        {/* Target Degree Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What degree are you pursuing? <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {['Undergraduate', 'Masters', 'PhD'].map(level => (
              <label
                key={level}
                className={`
                  flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${register('target_degree_level').name}
                `}
              >
                <input
                  type="radio"
                  value={level}
                  {...register('target_degree_level', { required: 'Please select a degree level' })}
                  className="sr-only"
                />
                <span className="font-medium">{level}</span>
              </label>
            ))}
          </div>
          {errors.target_degree_level && (
            <p className="text-red-500 text-sm mt-1">{errors.target_degree_level.message}</p>
          )}
        </div>

        {/* Target Countries */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Which countries are you interested in? <span className="text-red-500">*</span> (Select multiple)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {COUNTRIES.map(country => (
              <button
                key={country}
                type="button"
                onClick={() => toggleCountry(country)}
                className={`
                  px-4 py-3 rounded-lg font-medium transition-all border-2
                  ${selectedCountries.includes(country)
                    ? 'bg-[#FF8C42] text-white border-[#FF8C42]'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-[#FF8C42]'
                  }
                `}
              >
                {country}
              </button>
            ))}
          </div>
          {selectedCountries.length === 0 && (
            <p className="text-sm text-gray-500 mt-2">Please select at least one country</p>
          )}
        </div>

        {/* Field of Interest / Programs */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What programs/fields are you interested in? (Select multiple)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {PROGRAMS.map(program => (
              <button
                key={program}
                type="button"
                onClick={() => toggleProgram(program)}
                className={`
                  px-4 py-3 rounded-lg font-medium transition-all border-2 text-sm
                  ${selectedPrograms.includes(program)
                    ? 'bg-[#FF8C42] text-white border-[#FF8C42]'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-[#FF8C42]'
                  }
                `}
              >
                {program}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Intake */}
        <div>
          <label htmlFor="preferred_intake" className="block text-sm font-medium text-gray-700 mb-2">
            Preferred Intake
          </label>
          <select
            id="preferred_intake"
            {...register('preferred_intake')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          >
            <option value="">Select Intake</option>
            <option value="Fall 2025">Fall 2025 (Aug-Sep)</option>
            <option value="Spring 2026">Spring 2026 (Jan-Feb)</option>
            <option value="Fall 2026">Fall 2026 (Aug-Sep)</option>
            <option value="Spring 2027">Spring 2027 (Jan-Feb)</option>
          </select>
        </div>

        {/* Budget Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Annual Budget Range (USD)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Minimum</label>
              <input
                type="number"
                min="0"
                step="1000"
                placeholder="e.g., 20000"
                {...register('budget_min', {
                  min: { value: 0, message: 'Budget cannot be negative' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Maximum</label>
              <input
                type="number"
                min="0"
                step="1000"
                placeholder="e.g., 50000"
                {...register('budget_max', {
                  min: { value: 0, message: 'Budget cannot be negative' },
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Financial Options */}
        <div className="space-y-3">
          <label className="flex items-start gap-3 p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              {...register('scholarship_interest')}
              className="mt-1 w-5 h-5 text-[#FF8C42] rounded focus:ring-2 focus:ring-[#FF8C42]"
            />
            <div>
              <div className="font-medium text-gray-900">Interested in Scholarships</div>
              <div className="text-sm text-gray-600">I want to explore scholarship opportunities</div>
            </div>
          </label>

          <label className="flex items-start gap-3 p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              {...register('loan_required')}
              className="mt-1 w-5 h-5 text-[#FF8C42] rounded focus:ring-2 focus:ring-[#FF8C42]"
            />
            <div>
              <div className="font-medium text-gray-900">Need Education Loan</div>
              <div className="text-sm text-gray-600">I will need assistance with education financing</div>
            </div>
          </label>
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
            disabled={isLoading || selectedCountries.length === 0}
            className="px-8 py-3 bg-[#FF8C42] hover:bg-[#FF7B2E] text-white rounded-lg font-medium transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                Complete Profile
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
