'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, FolderOpen, Edit, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';

interface Course {
  id: string;
  title: string;
  description: string;
  level: string;
  category: string;
  price: string;
  programTitle: string;
  lessonCount: number;
  isPublished: boolean;
}

export default function AdminCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/courses');
      if (response.ok) {
        const data = await response.json();
        setCourses(data.courses || []);
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter courses
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      searchQuery === '' ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === 'all' || course.category.toLowerCase() === categoryFilter.toLowerCase();

    const matchesLevel =
      levelFilter === 'all' || course.level.toLowerCase() === levelFilter.toLowerCase();

    return matchesSearch && matchesCategory && matchesLevel;
  });

  // Get counts for filters
  const categoryCounts = {
    all: courses.length,
    cad: courses.filter((c) => c.category.toLowerCase() === 'cad').length,
    fea_analysis: courses.filter((c) => c.category.toLowerCase() === 'fea_analysis').length,
    design: courses.filter((c) => c.category.toLowerCase() === 'design').length,
    programming: courses.filter((c) => c.category.toLowerCase() === 'programming').length,
    management: courses.filter((c) => c.category.toLowerCase() === 'management').length,
  };

  const levelCounts = {
    all: courses.length,
    beginner: courses.filter((c) => c.level.toLowerCase() === 'beginner').length,
    intermediate: courses.filter((c) => c.level.toLowerCase() === 'intermediate').length,
    advanced: courses.filter((c) => c.level.toLowerCase() === 'advanced').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Courses</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage individual courses and their content
            </p>
          </div>
          <Button onClick={() => router.push('/admin/courses/new')}>
            <Plus className="w-4 h-4 mr-2" />
            Create Course
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses by title or description..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33] focus:border-transparent"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Category & Level Filters */}
          <div className="flex flex-wrap gap-4">
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Category:</span>
              {[
                { value: 'all', label: 'All', count: categoryCounts.all },
                { value: 'cad', label: 'CAD', count: categoryCounts.cad },
                { value: 'fea_analysis', label: 'FEA', count: categoryCounts.fea_analysis },
                { value: 'design', label: 'Design', count: categoryCounts.design },
                { value: 'programming', label: 'Programming', count: categoryCounts.programming },
                { value: 'management', label: 'Management', count: categoryCounts.management },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setCategoryFilter(filter.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    categoryFilter === filter.value
                      ? 'bg-[#001A33] text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {filter.label}
                  {filter.count !== undefined && (
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      categoryFilter === filter.value
                        ? 'bg-white/20'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {filter.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Level Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Level:</span>
              {[
                { value: 'all', label: 'All', count: levelCounts.all },
                { value: 'beginner', label: 'Beginner', count: levelCounts.beginner },
                { value: 'intermediate', label: 'Intermediate', count: levelCounts.intermediate },
                { value: 'advanced', label: 'Advanced', count: levelCounts.advanced },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setLevelFilter(filter.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    levelFilter === filter.value
                      ? 'bg-[#001A33] text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {filter.label}
                  {filter.count !== undefined && (
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      levelFilter === filter.value
                        ? 'bg-white/20'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {filter.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Courses List */}
        <div className="space-y-4">
          {filteredCourses.length === 0 ? (
            <Card className="p-8">
              <EmptyState
                icon={<FolderOpen className="w-16 h-16" strokeWidth={1.5} />}
                title="No courses yet"
                description="Get started by creating your first course."
                action={{
                  label: "Create Your First Course",
                  href: "/admin/courses/new",
                }}
              />
            </Card>
          ) : (
            filteredCourses.map((course) => (
              <Card key={course.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {course.title}
                          </h3>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            course.level === 'beginner'
                              ? 'bg-green-100 text-green-800'
                              : course.level === 'intermediate'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                          </span>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800`}>
                            {course.category.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {course.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>Program: {course.programTitle}</span>
                          <span>•</span>
                          <span>{course.lessonCount} lessons</span>
                          <span>•</span>
                          <span className="font-semibold text-[#001A33]">${parseFloat(course.price).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex gap-2">
                    <Button
                      onClick={() => router.push(`/admin/courses/${course.id}/edit`)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => router.push(`/admin/courses/${course.id}/curriculum`)}
                      variant="outline"
                      size="sm"
                    >
                      <FolderOpen className="w-4 h-4 mr-2" />
                      Content
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
