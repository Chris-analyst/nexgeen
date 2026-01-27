'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

interface Cohort {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  capacity: number;
  currentEnrollment: number;
}

interface ApplicationWizardProps {
  cohort: Cohort;
  programTitle: string;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

export interface ApplicationFormData {
  // Step 1: Personal Information
  phone: string;
  location: string;

  // Step 2: Additional Details
  experience: string;
  motivation: string;
  goals: string;

  // Step 3: Review (read-only)
  agreedToTerms: boolean;
}

const DEFAULT_FORM_DATA: ApplicationFormData = {
  phone: '',
  location: '',
  experience: '',
  motivation: '',
  goals: '',
  agreedToTerms: false,
};

export function ApplicationWizard({
  cohort,
  programTitle,
  onSubmit,
  onCancel,
  isSubmitting,
}: ApplicationWizardProps) {
  // Feature #130: Form state persistence
  // Store form data in component state (preserves during navigation within wizard)
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ApplicationFormData>(DEFAULT_FORM_DATA);

  // Feature #130: Persist form data to localStorage
  // This allows data to survive page refreshes and browser navigation
  const storageKey = `application-wizard-${cohort.id}`;

  // Load saved form data on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem(storageKey);
      const savedStep = localStorage.getItem(`${storageKey}-step`);

      if (savedData) {
        const parsed = JSON.parse(savedData);
        setFormData(parsed);
        console.log('Feature #130: Restored form data from localStorage', parsed);
      }

      if (savedStep) {
        const stepNum = parseInt(savedStep, 10);
        if (stepNum >= 1 && stepNum <= 3) {
          setCurrentStep(stepNum);
          console.log('Feature #130: Restored step from localStorage', stepNum);
        }
      }
    } catch (error) {
      console.error('Error loading saved form data:', error);
    }
  }, [storageKey]);

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(formData));
      localStorage.setItem(`${storageKey}-step`, currentStep.toString());
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  }, [formData, currentStep, storageKey]);

  // Update form field
  const updateField = (field: keyof ApplicationFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Navigation handlers
  const goToNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Clear saved data on successful submission
  const handleSubmit = () => {
    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem(`${storageKey}-step`);
      onSubmit();
    } catch (error) {
      console.error('Error clearing form data:', error);
      onSubmit();
    }
  };

  // Step validation
  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.phone.trim().length > 0 && formData.location.trim().length > 0;
      case 2:
        return formData.motivation.trim().length > 0;
      case 3:
        return formData.agreedToTerms;
      default:
        return false;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
      {/* Header with Progress Steps */}
      <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-5 z-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            Apply for {cohort.name}
          </h3>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Step Progress Indicator */}
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center flex-1">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 font-semibold ${
                currentStep === step
                  ? 'border-[#001A33] bg-[#001A33] text-white'
                  : currentStep > step
                  ? 'border-green-500 bg-green-500 text-white'
                  : 'border-gray-300 text-gray-400'
              }`}>
                {currentStep > step ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step
                )}
              </div>
              <div className="ml-2 text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
                {step === 1 ? 'Personal Info' : step === 2 ? 'Details' : 'Review'}
              </div>
              {step < 3 && (
                <div className={`flex-1 h-1 mx-4 ${
                  currentStep > step ? 'bg-green-500' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        {currentStep === 1 && (
          <Step1PersonalInfo
            formData={formData}
            updateField={updateField}
          />
        )}

        {currentStep === 2 && (
          <Step2Details
            formData={formData}
            updateField={updateField}
          />
        )}

        {currentStep === 3 && (
          <Step3Review
            formData={formData}
            updateField={updateField}
            cohort={cohort}
            programTitle={programTitle}
          />
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            type="button"
            variant="outline"
            onClick={currentStep === 1 ? onCancel : goToPreviousStep}
            disabled={isSubmitting}
            className="min-h-[44px]"
          >
            {currentStep === 1 ? 'Cancel' : 'Previous'}
          </Button>

          {currentStep < 3 ? (
            <Button
              type="button"
              onClick={goToNextStep}
              disabled={!isStepValid() || isSubmitting}
              className="min-h-[44px] bg-[#001A33] text-white hover:bg-[#001A33]/90"
            >
              Next
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={!isStepValid() || isSubmitting}
              className="min-h-[44px] bg-[#001A33] text-white hover:bg-[#001A33]/90"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                'Submit Application'
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Step 1: Personal Information
function Step1PersonalInfo({
  formData,
  updateField,
}: {
  formData: ApplicationFormData;
  updateField: (field: keyof ApplicationFormData, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Step 1: Personal Information
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Please provide your contact information so we can reach you about your application.
        </p>
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Phone Number *
        </label>
        <Input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          placeholder="+1 (555) 123-4567"
          className="w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Location *
        </label>
        <Input
          id="location"
          type="text"
          value={formData.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="e.g., Austin, TX"
          className="w-full"
          required
        />
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Feature #130 Test:</strong> Fill in these fields, click "Next", fill the next step, then use your browser's back button. Your data should still be here!
        </p>
      </div>
    </div>
  );
}

// Step 2: Additional Details
function Step2Details({
  formData,
  updateField,
}: {
  formData: ApplicationFormData;
  updateField: (field: keyof ApplicationFormData, value: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Step 2: Additional Details
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tell us more about yourself and why you want to join this program.
        </p>
      </div>

      <div>
        <label htmlFor="experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Relevant Experience
        </label>
        <Textarea
          id="experience"
          value={formData.experience}
          onChange={(e) => updateField('experience', e.target.value)}
          placeholder="Describe any relevant experience you have..."
          rows={3}
          className="w-full"
        />
      </div>

      <div>
        <label htmlFor="motivation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Why do you want to join this program? *
        </label>
        <Textarea
          id="motivation"
          value={formData.motivation}
          onChange={(e) => updateField('motivation', e.target.value)}
          placeholder="Tell us why you're interested..."
          rows={3}
          className="w-full"
          required
        />
      </div>

      <div>
        <label htmlFor="goals" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          What do you hope to achieve?
        </label>
        <Textarea
          id="goals"
          value={formData.goals}
          onChange={(e) => updateField('goals', e.target.value)}
          placeholder="Describe your learning goals..."
          rows={3}
          className="w-full"
        />
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Feature #130 Test:</strong> Fill in at least the motivation field (required), then click "Next". Try using the back button - all your data should be preserved!
        </p>
      </div>
    </div>
  );
}

// Step 3: Review & Submit
function Step3Review({
  formData,
  updateField,
  cohort,
  programTitle,
}: {
  formData: ApplicationFormData;
  updateField: (field: keyof ApplicationFormData, value: string | boolean) => void;
  cohort: Cohort;
  programTitle: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Step 3: Review & Submit
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Please review your application before submitting.
        </p>
      </div>

      {/* Summary Card */}
      <Card className="p-6 bg-gray-50 dark:bg-gray-700">
        <h5 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Application Summary
        </h5>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Program
            </label>
            <p className="text-gray-900 dark:text-white font-medium">{programTitle}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Cohort
            </label>
            <p className="text-gray-900 dark:text-white font-medium">{cohort.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Dates
            </label>
            <p className="text-gray-900 dark:text-white">
              {new Date(cohort.startDate).toLocaleDateString()} - {new Date(cohort.endDate).toLocaleDateString()}
            </p>
          </div>

          <hr className="border-gray-300 dark:border-gray-600" />

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Phone
            </label>
            <p className="text-gray-900 dark:text-white">{formData.phone || 'Not provided'}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Location
            </label>
            <p className="text-gray-900 dark:text-white">{formData.location || 'Not provided'}</p>
          </div>

          {formData.experience && (
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Experience
              </label>
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{formData.experience}</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Motivation
            </label>
            <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{formData.motivation || 'Not provided'}</p>
          </div>

          {formData.goals && (
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Goals
              </label>
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{formData.goals}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Terms Agreement */}
      <div className="space-y-2">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.agreedToTerms}
            onChange={(e) => updateField('agreedToTerms', e.target.checked)}
            className="mt-1 w-5 h-5 text-[#001A33] border-gray-300 rounded focus:ring-[#001A33]"
            required
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            I agree that the information provided is accurate and I understand that my application will be reviewed by the instructor. *
          </span>
        </label>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Feature #130 Test:</strong> Review your data above. Try using the browser back button - all data should be preserved when you return!
        </p>
      </div>
    </div>
  );
}
