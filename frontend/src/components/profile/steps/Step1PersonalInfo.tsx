import { useForm } from 'react-hook-form'
import type { UserProfile, ProfileUpdate } from '../../../types/profile'

interface Step1Props {
  profile: UserProfile | null
  onComplete: (data: ProfileUpdate) => void
  onPrevious: () => void
  isLoading: boolean
}

interface PersonalInfoForm {
  date_of_birth: string
  current_city: string
  current_state: string
  current_country: string
  journey_phase: string
}

export default function Step1PersonalInfo({ profile, onComplete, onPrevious, isLoading }: Step1Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonalInfoForm>({
    defaultValues: {
      date_of_birth: profile?.date_of_birth || '',
      current_city: profile?.current_city || '',
      current_state: profile?.current_state || '',
      current_country: profile?.current_country || 'India',
      journey_phase: profile?.journey_phase || 'exploration',
    },
  })

  const onSubmit = (data: PersonalInfoForm) => {
    onComplete(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Personal Information</h2>
          <p className="text-gray-600">Let's start with some basic details about you</p>
        </div>

        {/* Date of Birth */}
        <div>
          <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            id="date_of_birth"
            {...register('date_of_birth', {
              required: 'Date of birth is required',
            })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          />
          {errors.date_of_birth && (
            <p className="text-red-500 text-sm mt-1">{errors.date_of_birth.message}</p>
          )}
        </div>

        {/* Current City */}
        <div>
          <label htmlFor="current_city" className="block text-sm font-medium text-gray-700 mb-2">
            Current City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="current_city"
            placeholder="e.g., Bangalore"
            {...register('current_city', {
              required: 'City is required',
              minLength: { value: 2, message: 'City name must be at least 2 characters' },
            })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          />
          {errors.current_city && (
            <p className="text-red-500 text-sm mt-1">{errors.current_city.message}</p>
          )}
        </div>

        {/* Current State */}
        <div>
          <label htmlFor="current_state" className="block text-sm font-medium text-gray-700 mb-2">
            Current State
          </label>
          <input
            type="text"
            id="current_state"
            placeholder="e.g., Karnataka"
            {...register('current_state')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          />
        </div>

        {/* Current Country */}
        <div>
          <label htmlFor="current_country" className="block text-sm font-medium text-gray-700 mb-2">
            Current Country <span className="text-red-500">*</span>
          </label>
          <select
            id="current_country"
            {...register('current_country', { required: 'Country is required' })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          >
            <option value="India">India</option>
            <option value="USA">USA</option>
            <option value="Canada">Canada</option>
            <option value="UK">UK</option>
            <option value="Australia">Australia</option>
            <option value="Other">Other</option>
          </select>
          {errors.current_country && (
            <p className="text-red-500 text-sm mt-1">{errors.current_country.message}</p>
          )}
        </div>

        {/* Journey Phase */}
        <div>
          <label htmlFor="journey_phase" className="block text-sm font-medium text-gray-700 mb-2">
            Where are you in your study abroad journey?
          </label>
          <select
            id="journey_phase"
            {...register('journey_phase')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          >
            <option value="exploration">Just exploring options</option>
            <option value="preparation">Preparing for tests (GRE/TOEFL)</option>
            <option value="shortlisting">Shortlisting universities</option>
            <option value="application">Applying to universities</option>
            <option value="offer">Received offer(s)</option>
            <option value="visa">Applying for visa</option>
            <option value="pre_departure">Preparing to travel</option>
          </select>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onPrevious}
            disabled
            className="px-6 py-3 text-gray-400 bg-gray-100 rounded-lg font-medium cursor-not-allowed"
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
