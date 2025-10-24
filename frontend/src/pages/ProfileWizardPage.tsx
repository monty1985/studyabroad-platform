import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { profileService } from '../services/profileService'
import WizardProgress from '../components/profile/WizardProgress'
import type { UserProfile, ProfileUpdate } from '../types/profile'

// Step components (we'll create these next)
import Step1PersonalInfo from '../components/profile/steps/Step1PersonalInfo'
import Step2Education from '../components/profile/steps/Step2Education'
import Step3TestScores from '../components/profile/steps/Step3TestScores'
import Step4Preferences from '../components/profile/steps/Step4Preferences'

export default function ProfileWizardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [currentStep, setCurrentStep] = useState(1)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const stepTitles = ['Personal Info', 'Education', 'Test Scores', 'Preferences']
  const totalSteps = 4

  // Load existing profile on mount
  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const data = await profileService.getProfile()
      setProfile(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load profile')
      console.error('Profile load error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Save profile data and move to next step
  const handleStepComplete = async (stepData: ProfileUpdate) => {
    setError('')
    setIsSaving(true)

    try {
      const updatedProfile = await profileService.updateProfile(stepData)
      setProfile(updatedProfile)

      // Auto-advance to next step or finish
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1)
      } else {
        // Wizard complete - redirect to dashboard
        navigate('/dashboard')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save profile')
      console.error('Profile save error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // Navigate to previous step
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setError('')
    }
  }

  // Skip wizard and go to dashboard
  const handleSkip = () => {
    if (confirm('Are you sure you want to skip profile setup? You can complete it later.')) {
      navigate('/dashboard')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block w-16 h-16 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Complete Your Profile
          </h1>
          <p className="text-gray-600">
            Help us personalize your study abroad journey
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
          {/* Progress Indicator */}
          <WizardProgress
            currentStep={currentStep}
            totalSteps={totalSteps}
            stepTitles={stepTitles}
          />

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">⚠️ {error}</p>
            </div>
          )}

          {/* Step Content */}
          <div className="mb-8">
            {currentStep === 1 && (
              <Step1PersonalInfo
                profile={profile}
                onComplete={handleStepComplete}
                onPrevious={handlePrevious}
                isLoading={isSaving}
              />
            )}
            {currentStep === 2 && (
              <Step2Education
                profile={profile}
                onComplete={handleStepComplete}
                onPrevious={handlePrevious}
                isLoading={isSaving}
              />
            )}
            {currentStep === 3 && (
              <Step3TestScores
                profile={profile}
                onComplete={handleStepComplete}
                onPrevious={handlePrevious}
                isLoading={isSaving}
              />
            )}
            {currentStep === 4 && (
              <Step4Preferences
                profile={profile}
                onComplete={handleStepComplete}
                onPrevious={handlePrevious}
                isLoading={isSaving}
              />
            )}
          </div>

          {/* Skip Button */}
          <div className="text-center space-y-3">
            <button
              onClick={() => navigate('/onboarding')}
              className="w-full py-3 bg-gradient-to-r from-[#FF8C42] to-[#FF7B2E] hover:shadow-md text-white rounded-lg font-medium transition-shadow flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              Or use AI Onboarding Instead
            </button>
            <button
              onClick={handleSkip}
              className="text-gray-500 hover:text-gray-700 text-sm underline"
            >
              I'll complete this later
            </button>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center text-sm text-gray-500">
          Your progress is auto-saved after each step
        </div>
      </div>
    </div>
  )
}
