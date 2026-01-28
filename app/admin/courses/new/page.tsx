'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';

interface Program {
  id: string;
  title: string;
}

export default function NewCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [programs, setPrograms] = useState<Program[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'beginner',
    category: 'other',
    language: 'english',
    price: '',
    hasCertificate: true,
    learningOutcomes: '',
    prerequisites: '',
    programId: '',
    newProgramName: '',
  });

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      const response = await fetch('/api/programs');
      if (response.ok) {
        const data = await response.json();
        setPrograms(data || []);
      }
    } catch (error) {
      console.error('Failed to load programs:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalProgramId = formData.programId;

      // If creating new program, do that first
      if (!finalProgramId && formData.newProgramName) {
        const programResponse = await fetch('/api/programs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.newProgramName,
            type: 'self_paced',
            selfPacedPrice: parseFloat(formData.price) || 0,
            description: `Program containing ${formData.title}`,
          }),
        });

        if (!programResponse.ok) {
          throw new Error('Failed to create program');
        }

        const programData = await programResponse.json();
        finalProgramId = programData.program.id;
      } else if (!finalProgramId) {
        throw new Error('Please select a program or create a new one');
      }

      // Parse learning outcomes
      const learningOutcomesArray = formData.learningOutcomes
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

      // Create course
      const courseResponse = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: finalProgramId,
          title: formData.title,
          description: formData.description,
          level: formData.level,
          category: formData.category,
          language: formData.language,
          price: parseFloat(formData.price) || 0,
          hasCertificate: formData.hasCertificate,
          learningOutcomes: learningOutcomesArray,
          prerequisites: formData.prerequisites ? formData.prerequisites.split('\n').map(line => line.trim()).filter(line => line.length > 0) : null,
        }),
      });

      if (!courseResponse.ok) {
        throw new Error('Failed to create course');
      }

      const courseData = await courseResponse.json();

      // Redirect to curriculum builder
      router.push(`/admin/courses/${courseData.course.id}/curriculum`);
    } catch (error) {
      console.error('Error creating course:', error);
      alert(error instanceof Error ? error.message : 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/admin/courses')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Create New Course</h1>
          <p className="mt-2 text-sm text-gray-600">
            Set up your course details and assign it to a program
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Title *
                </label>
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Introduction to CAD Design"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what students will learn..."
                  rows={4}
                  required
                />
              </div>

              {/* Level, Category, Language */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Level
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33]"
                    required
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33]"
                    required
                  >
                    <option value="cad">CAD</option>
                    <option value="fea_analysis">FEA Analysis</option>
                    <option value="design">Design</option>
                    <option value="programming">Programming</option>
                    <option value="management">Management</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Language
                  </label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33]"
                    required
                  >
                    <option value="english">English</option>
                    <option value="spanish">Spanish</option>
                    <option value="french">French</option>
                    <option value="german">German</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Individual Course Price ($) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="49.99"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">
                  Price for individual course purchase (separate from program pricing)
                </p>
              </div>

              {/* Certificate Toggle */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hasCertificate"
                  checked={formData.hasCertificate}
                  onChange={(e) => setFormData({ ...formData, hasCertificate: e.target.checked })}
                  className="w-4 h-4 text-[#001A33] border-gray-300 rounded focus:ring-[#001A33]"
                />
                <label htmlFor="hasCertificate" className="text-sm font-medium text-gray-700">
                  Course completion certificate
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Learning Outcomes */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Learning Outcomes</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                What students will learn (one per line)
              </label>
              <Textarea
                value={formData.learningOutcomes}
                onChange={(e) => setFormData({ ...formData, learningOutcomes: e.target.value })}
                placeholder="Master CAD design principles&#10;Learn industry-standard tools&#10;Build portfolio projects"
                rows={4}
              />
              <p className="mt-1 text-xs text-gray-500">
                Enter each learning outcome on a new line
              </p>
            </CardContent>
          </Card>

          {/* Prerequisites */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Prerequisites (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Required knowledge or courses (one per line)
              </label>
              <Textarea
                value={formData.prerequisites}
                onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
                placeholder="Basic understanding of engineering concepts&#10;Familiarity with design software"
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Program Assignment */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Program Assignment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Existing Program
                </label>
                <select
                  value={formData.programId}
                  onChange={(e) => setFormData({ ...formData, programId: e.target.value, newProgramName: '' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33]"
                >
                  <option value="">-- Select a program --</option>
                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-center text-sm text-gray-500">OR</div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Create New Program
                </label>
                <Input
                  type="text"
                  value={formData.newProgramName}
                  onChange={(e) => setFormData({ ...formData, newProgramName: e.target.value, programId: '' })}
                  placeholder="e.g., CAD Design Mastery"
                />
                <p className="mt-1 text-xs text-gray-500">
                  A new program will be created with this course
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/courses')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#001A33] text-[#F8FF00] hover:bg-[#001A33]/90"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Creating...' : 'Create Course'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
