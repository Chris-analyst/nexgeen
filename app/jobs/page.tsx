'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Building2, DollarSign, Briefcase, Filter } from 'lucide-react';
import Link from 'next/link';
import JobModal from '@/components/jobs/job-modal';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: 'full_time' | 'contract' | 'freelance' | 'open_to_all';
  description: string;
  requirements: string;
  salaryMin: string | null;
  salaryMax: string | null;
  applicationUrl: string | null;
  applicationEmail: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface JobsResponse {
  jobs: Job[];
  stats: {
    activeJobs: number;
    locations: number;
    companies: number;
  };
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState('');
  const [stats, setStats] = useState({ activeJobs: 0, locations: 0, companies: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch jobs with filters
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchTerm) params.set('search', searchTerm);
        if (locationFilter) params.set('location', locationFilter);
        if (employmentTypeFilter) params.set('employmentType', employmentTypeFilter);

        const response = await fetch(`/api/jobs?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch jobs');

        const data: JobsResponse = await response.json();
        setJobs(data.jobs);
        setStats(data.stats);
      } catch (error) {
        console.error('Error fetching jobs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [searchTerm, locationFilter, employmentTypeFilter]);

  // Format salary range
  const formatSalary = (min: string | null, max: string | null) => {
    if (!min && !max) return 'Competitive';
    if (min && max) return `$${min} - $${max}`;
    if (min) return `$${min}+`;
    return 'Up to $' + max;
  };

  // Get employment type label
  const getEmploymentTypeLabel = (type: string) => {
    switch (type) {
      case 'full_time':
        return 'Full-time';
      case 'contract':
        return 'Contract';
      case 'freelance':
        return 'Freelance';
      case 'open_to_all':
        return 'Open to All';
      default:
        return type;
    }
  };

  // Handle job application
  const handleApply = (job: Job) => {
    if (job.applicationUrl) {
      window.open(job.applicationUrl, '_blank');
    } else if (job.applicationEmail) {
      const subject = encodeURIComponent(`Application for ${job.title}`);
      const body = encodeURIComponent(
        `Dear Hiring Manager,\n\nI am writing to express my interest in the ${job.title} position at ${job.company}.\n\n[Your cover letter and qualifications]\n\nBest regards`
      );
      window.location.href = `mailto:${job.applicationEmail}?subject=${subject}&body=${body}`;
    }
  };

  // Open job modal
  const handleOpenModal = (job: Job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  // Close job modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedJob(null), 200); // Clear after animation
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#001A33] to-[#0E7490] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Find Your Dream Job
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Browse open positions from top employers and take the next step in your career
            </p>

            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search jobs by title, company, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-900 bg-white/95 backdrop-blur-sm border-2 border-white/30 shadow-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-white/50 min-h-[44px]"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg transition min-h-[44px]"
              >
                <Filter className="w-5 h-5" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white border-b border-gray-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Location Filter */}
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  placeholder="e.g., Austin, TX"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0E7490] min-h-[44px]"
                />
              </div>

              {/* Employment Type Filter */}
              <div>
                <label htmlFor="employmentType" className="block text-sm font-medium text-gray-700 mb-1">
                  Employment Type
                </label>
                <select
                  id="employmentType"
                  value={employmentTypeFilter}
                  onChange={(e) => setEmploymentTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0E7490] min-h-[44px]"
                >
                  <option value="">All Types</option>
                  <option value="full_time">Full-time</option>
                  <option value="contract">Contract</option>
                  <option value="freelance">Freelance</option>
                  <option value="open_to_all">Open to All</option>
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {(searchTerm || locationFilter || employmentTypeFilter) && (
              <div className="mt-4">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setLocationFilter('');
                    setEmploymentTypeFilter('');
                  }}
                  className="text-sm text-[#0E7490] hover:text-[#00B4D8] min-h-[44px] inline-flex items-center px-2 py-2"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Statistics Cards */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-[#0E7490] mb-2">
                {loading ? '...' : stats.activeJobs}
              </div>
              <p className="text-gray-700 font-medium">Active Jobs</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {loading ? '...' : stats.locations}
              </div>
              <p className="text-gray-700 font-medium">Locations</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {loading ? '...' : stats.companies}
              </div>
              <p className="text-gray-700 font-medium">Companies</p>
            </div>
          </div>
        </div>
      </section>

      {/* Jobs Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0E7490]"></div>
            </div>
          ) : jobs.length === 0 ? (
            /* Empty State */
            <div className="text-center py-12">
              <div className="flex justify-center mb-4">
                <Briefcase className="w-16 h-16 text-gray-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No jobs found
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                We couldn't find any jobs matching your search criteria. Try adjusting your filters or search terms.
              </p>
              {(searchTerm || locationFilter || employmentTypeFilter) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setLocationFilter('');
                    setEmploymentTypeFilter('');
                  }}
                  className="px-6 py-3 bg-[#001A33] text-white rounded-md hover:bg-[#0E7490] transition-colors duration-200 font-medium min-h-[44px]"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow duration-200"
                >
                  {/* Job Title and Company */}
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {job.title}
                    </h3>
                    <p className="text-gray-600 flex items-center gap-2">
                      <Building2 className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{job.company}</span>
                    </p>
                  </div>

                  {/* Location and Employment Type */}
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{job.location}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {getEmploymentTypeLabel(job.employmentType)}
                      </span>
                    </div>
                  </div>

                  {/* Salary Range */}
                  {(job.salaryMin || job.salaryMax) && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 flex-shrink-0" />
                        <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                      </p>
                    </div>
                  )}

                  {/* Description (truncated) */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {job.description}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => handleApply(job)}
                      className="flex-1 px-4 py-3 bg-[#001A33] text-white rounded-md hover:bg-[#0E7490] transition-colors duration-200 font-medium min-h-[44px]"
                    >
                      Apply
                    </button>
                    <button
                      onClick={() => handleOpenModal(job)}
                      className="flex-1 px-4 py-3 border-2 border-[#001A33] text-[#001A33] rounded-md hover:bg-[#001A33] hover:text-white transition-colors duration-200 font-medium min-h-[44px]"
                    >
                      More Details
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Can't Find the Right Role? CTA Section */}
      <section className="py-16 bg-gradient-to-r from-[#001A33] to-[#0E7490] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Can't Find the Right Role?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Create your candidate profile and let employers discover you
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              href="/sign-up"
              className="bg-white text-[#001A33] px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2 min-h-[44px]"
            >
              Create Profile
            </Link>
            <Link
              href="/programs"
              className="bg-[#001A33]/50 text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#001A33]/40 transition flex items-center gap-2 border border-white/30 min-h-[44px]"
            >
              Browse Programs
            </Link>
          </div>
        </div>
      </section>

      {/* Job Modal */}
      <JobModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApply={handleApply}
      />
    </div>
  );
}
