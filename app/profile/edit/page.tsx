'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

interface CandidateProfile {
  id?: string;
  phone?: string;
  location?: string;
  employmentType: 'full_time' | 'contract' | 'freelance' | 'open_to_all';
  availabilityStatus: 'available' | 'not_available' | 'employed';
  about?: string;
  skills: string[];
  isStudent: boolean;
  isGraduate: boolean;
}

export default function EditProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state with sensible defaults
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<'full_time' | 'contract' | 'freelance' | 'open_to_all'>('open_to_all'); // Default: Open to All
  const [availabilityStatus, setAvailabilityStatus] = useState<'available' | 'not_available' | 'employed'>('available'); // Default: Available
  const [about, setAbout] = useState('');
  const [skills, setSkills] = useState<string[]>([]); // Default: Empty array
  const [skillInput, setSkillInput] = useState('');
  const [isStudent, setIsStudent] = useState(false);
  const [isGraduate, setIsGraduate] = useState(false);

  // Store original profile data for reset functionality
  const [originalProfile, setOriginalProfile] = useState<CandidateProfile | null>(null);

  // Load existing profile
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch('/api/candidate-profile');
        if (response.ok) {
          const data = await response.json();
          if (data) {
            // Store original data
            setOriginalProfile(data);

            setPhone(data.phone || '');
            setLocation(data.location || '');
            setEmploymentType(data.employmentType || '');
            setAvailabilityStatus(data.availabilityStatus || '');
            setAbout(data.about || '');
            setSkills(data.skills || []);
            setIsStudent(data.isStudent || false);
            setIsGraduate(data.isGraduate || false);
          }
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  // Reset form to original values
  const handleReset = () => {
    if (originalProfile) {
      // Reset to loaded profile data
      setPhone(originalProfile.phone || '');
      setLocation(originalProfile.location || '');
      setEmploymentType(originalProfile.employmentType || '');
      setAvailabilityStatus(originalProfile.availabilityStatus || '');
      setAbout(originalProfile.about || '');
      setSkills(originalProfile.skills || []);
      setIsStudent(originalProfile.isStudent || false);
      setIsGraduate(originalProfile.isGraduate || false);
      setSkillInput('');
    } else {
      // No original profile, reset to empty defaults
      setPhone('');
      setLocation('');
      setEmploymentType('');
      setAvailabilityStatus('');
      setAbout('');
      setSkills([]);
      setIsStudent(false);
      setIsGraduate(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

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
          isStudent,
          isGraduate,
        })
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile');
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
                <option value="" disabled>Select employment type</option>
                <option value="full_time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="open_to_all">Open to All</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Choose your preferred employment type</p>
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
                <option value="" disabled>Select availability status</option>
                <option value="available">Available</option>
                <option value="not_available">Not Available</option>
                <option value="employed">Employed</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Indicate your current availability</p>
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
                        className="hover:text-blue-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Status Badges */}
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  id="isStudent"
                  type="checkbox"
                  checked={isStudent}
                  onChange={(e) => setIsStudent(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="isStudent" className="ml-2 block text-sm text-gray-700">
                  I am a student
                </label>
              </div>

              <div className="flex items-center">
                <input
                  id="isGraduate"
                  type="checkbox"
                  checked={isGraduate}
                  onChange={(e) => setIsGraduate(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="isGraduate" className="ml-2 block text-sm text-gray-700">
                  I am a program graduate
                </label>
              </div>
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
