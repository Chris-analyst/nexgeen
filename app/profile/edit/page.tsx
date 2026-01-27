'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Checkbox } from '@/components/ui/checkbox';

interface CandidateProfile {
  id?: string;
  phone?: string;
  location?: string;
  employmentType: 'full_time' | 'contract' | 'freelance' | 'open_to_all';
  availabilityStatus: 'available' | 'not_available' | 'employed';
  about?: string;
  skills: string[];
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  isStudent: boolean;
  isGraduate: boolean;
  visibility: 'public' | 'private' | 'employers_only';
}

export default function EditProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');

  // Form state with sensible defaults
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<'full_time' | 'contract' | 'freelance' | 'open_to_all'>('open_to_all'); // Default: Open to All
  const [availabilityStatus, setAvailabilityStatus] = useState<'available' | 'not_available' | 'employed'>('available'); // Default: Available
  const [about, setAbout] = useState('');
  const [skills, setSkills] = useState<string[]>([]); // Default: Empty array
  const [skillInput, setSkillInput] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isStudent, setIsStudent] = useState(false);
  const [isGraduate, setIsGraduate] = useState(false);
  const [visibility, setVisibility] = useState<'public' | 'private' | 'employers_only'>('public');
  const [error, setError] = useState('');

  // Store original profile data for reset functionality
  const [originalProfile, setOriginalProfile] = useState<CandidateProfile | null>(null);

  // Load existing profile
  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch('/api/candidate-profile', {
          signal: abortController.signal,
        });
        if (response.ok) {
          const data = await response.json();
          if (data) {
            // Store original data
            setOriginalProfile(data);

            setPhone(data.phone || '');
            setLocation(data.location || '');
            setEmploymentType(data.employmentType || 'open_to_all');
            setAvailabilityStatus(data.availabilityStatus || 'available');
            setAbout(data.about || '');
            setSkills(data.skills || []);
            setPortfolioUrl(data.portfolioUrl || '');
            setGithubUrl(data.githubUrl || '');
            setLinkedinUrl(data.linkedinUrl || '');
            setResumeUrl(data.resumeUrl || '');
            setIsStudent(data.isStudent || false);
            setIsGraduate(data.isGraduate || false);
            setVisibility(data.visibility || 'public');
          }
        }
      } catch (error) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        console.error('Failed to load profile:', error);
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    // Feature #240: Cleanup function - abort request if component unmounts
    return () => {
      abortController.abort();
    };
  }, []);

  // Reset form to original values
  const handleReset = () => {
    if (originalProfile) {
      // Reset to loaded profile data
      setPhone(originalProfile.phone || '');
      setLocation(originalProfile.location || '');
      setEmploymentType(originalProfile.employmentType || 'open_to_all');
      setAvailabilityStatus(originalProfile.availabilityStatus || 'available');
      setAbout(originalProfile.about || '');
      setSkills(originalProfile.skills || []);
      setPortfolioUrl(originalProfile.portfolioUrl || '');
      setGithubUrl(originalProfile.githubUrl || '');
      setLinkedinUrl(originalProfile.linkedinUrl || '');
      setResumeUrl(originalProfile.resumeUrl || '');
      setIsStudent(originalProfile.isStudent || false);
      setIsGraduate(originalProfile.isGraduate || false);
      setVisibility(originalProfile.visibility || 'public');
      setSkillInput('');
    } else {
      // No original profile, reset to sensible defaults
      setPhone('');
      setLocation('');
      setEmploymentType('open_to_all');
      setAvailabilityStatus('available');
      setAbout('');
      setSkills([]);
      setPortfolioUrl('');
      setGithubUrl('');
      setLinkedinUrl('');
      setResumeUrl('');
      setIsStudent(false);
      setIsGraduate(false);
      setVisibility('public');
      setSkillInput('');
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are allowed');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadMessage('Uploading...');
    setError('');

    try {
      // Simulate progress for the upload (since we can't track real progress with fetch)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('/api/resume-upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();

        // Feature #245: Handle concurrent upload rejection (429 status)
        if (response.status === 429) {
          throw new Error(errorData.error || 'Another upload is already in progress. Please wait.');
        }

        throw new Error(errorData.error || 'Failed to upload resume');
      }

      const data = await response.json();
      setResumeUrl(data.url);
      setUploadProgress(100);
      setUploadMessage('Upload complete!');

      // Clear success message after 3 seconds
      setTimeout(() => {
        setUploadMessage('');
        setUploadProgress(0);
      }, 3000);
    } catch (error) {
      console.error('Failed to upload resume:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload resume');
      setUploadProgress(0);
      setUploadMessage('');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/candidate-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phone || null,
          location: location || null,
          employmentType,
          availabilityStatus,
          about: about || null,
          skills,
          portfolioUrl: portfolioUrl || null,
          githubUrl: githubUrl || null,
          linkedinUrl: linkedinUrl || null,
          resumeUrl: resumeUrl || null,
          isStudent,
          isGraduate,
          visibility,
        })
      });

      if (response.ok) {
        router.push('/dashboard?profile=updated');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Edit Candidate Profile</h1>
          <p className="mt-2 text-sm text-gray-600">
            Update your profile to be visible to employers
          </p>
        </div>

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error message */}
            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm font-bold text-red-800">{error}</p>
              </div>
            )}

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="w-full"
              />
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Austin, TX"
                className="w-full"
              />
            </div>

            {/* Employment Type */}
            <div>
              <label htmlFor="employmentType" className="block text-sm font-medium text-gray-700 mb-2">
                Employment Type *
              </label>
              <select
                id="employmentType"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as any)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              >
                <option value="full_time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="open_to_all">Open to All</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Default: Open to All</p>
            </div>

            {/* Availability Status */}
            <div>
              <label htmlFor="availabilityStatus" className="block text-sm font-medium text-gray-700 mb-2">
                Availability Status *
              </label>
              <select
                id="availabilityStatus"
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value as any)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              >
                <option value="available">Available</option>
                <option value="not_available">Not Available</option>
                <option value="employed">Employed</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Default: Available</p>
            </div>

            {/* Profile Visibility */}
            <div>
              <label htmlFor="visibility" className="block text-sm font-medium text-gray-700 mb-2">
                Profile Visibility *
              </label>
              <select
                id="visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as any)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              >
                <option value="public">Public - Visible to everyone</option>
                <option value="employers_only">Employers Only - Visible only to registered employers</option>
                <option value="private">Private - Hidden from everyone</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Default: Public</p>
            </div>

            {/* About */}
            <div>
              <label htmlFor="about" className="block text-sm font-medium text-gray-700 mb-2">
                About
              </label>
              <Textarea
                id="about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Tell employers about yourself..."
                rows={4}
                className="w-full"
              />
            </div>

            {/* Portfolio URL */}
            <div>
              <label htmlFor="portfolioUrl" className="block text-sm font-medium text-gray-700 mb-2">
                Portfolio URL
              </label>
              <Input
                id="portfolioUrl"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://your-portfolio.com"
                className="w-full"
              />
            </div>

            {/* GitHub URL */}
            <div>
              <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-700 mb-2">
                GitHub URL
              </label>
              <Input
                id="githubUrl"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/yourusername"
                className="w-full"
              />
            </div>

            {/* LinkedIn URL */}
            <div>
              <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn URL
              </label>
              <Input
                id="linkedinUrl"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
                className="w-full"
              />
            </div>

            {/* Skills */}
            <div>
              <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                Skills
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  id="skills"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="e.g., React, Python"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={addSkill}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="hover:text-[#00E5FF]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Resume Upload */}
            <div>
              <label htmlFor="resume" className="block text-sm font-medium text-gray-700 mb-2">
                Resume (PDF, max 5MB)
              </label>
              <Input
                id="resume"
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                disabled={uploading}
                className="w-full"
              />
              {resumeUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#00E5FF] hover:text-blue-800"
                  >
                    View current resume
                  </a>
                </div>
              )}
              {uploading && (
                <div className="mt-3">
                  <ProgressBar
                    progress={uploadProgress}
                    message={uploadMessage}
                  />
                </div>
              )}
            </div>

            {/* Status Badges */}
            <div className="space-y-3">
              <Checkbox
                id="isStudent"
                checked={isStudent}
                onChange={(e) => setIsStudent(e.target.checked)}
                label="I am a student"
              />

              <Checkbox
                id="isGraduate"
                checked={isGraduate}
                onChange={(e) => setIsGraduate(e.target.checked)}
                label="I am a program graduate"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                disabled={saving}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/dashboard')}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="min-w-[100px]"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
