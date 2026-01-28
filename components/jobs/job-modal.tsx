'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, MapPin, Building2, DollarSign, Briefcase, Mail, ExternalLink, Calendar } from 'lucide-react';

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

interface JobModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
  onApply: (job: Job) => void;
}

/**
 * JobModal Component
 *
 * Displays detailed job information in a centered modal overlay.
 * Features:
 * - Centered overlay with semi-transparent backdrop
 * - 600px width, 80% viewport height max
 * - White background with rounded corners
 * - Smooth fade-in and scale-up animation
 * - Responsive design for mobile
 * - Full job description and requirements
 * - Apply button for quick application
 */
export default function JobModal({ job, isOpen, onClose, onApply }: JobModalProps) {
  const [isClosing, setIsClosing] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isClosing) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isClosing]);

  // Focus trap for accessibility
  useEffect(() => {
    if (isOpen && !isClosing && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      if (firstElement) {
        firstElement.focus();
      }
    }
  }, [isOpen, isClosing]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200); // Match animation duration
  };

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

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal Content */}
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{
          opacity: isClosing ? 0 : 1,
          scale: isClosing ? 0.95 : 1
        }}
        transition={{ duration: 0.2 }}
        className="relative bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-200">
          <div className="flex-1 pr-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {job?.title}
            </h2>
            <p className="text-gray-600 flex items-center gap-2">
              <Building2 className="w-4 h-4 flex-shrink-0" />
              <span>{job?.company}</span>
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Job Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 flex-shrink-0 text-[#0E7490]" />
              <span className="truncate">{job?.location}</span>
            </div>

            {/* Employment Type */}
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 flex-shrink-0 text-[#0E7490]" />
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {job && getEmploymentTypeLabel(job.employmentType)}
              </span>
            </div>

            {/* Salary */}
            {(job?.salaryMin || job?.salaryMax) && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <DollarSign className="w-4 h-4 flex-shrink-0 text-[#0E7490]" />
                <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
              </div>
            )}

            {/* Posted Date */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 flex-shrink-0 text-[#0E7490]" />
              <span>Posted {job && formatDate(job.createdAt)}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {job?.description}
            </div>
          </div>

          {/* Requirements */}
          {job?.requirements && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {job.requirements}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => job && onApply(job)}
            className="flex-1 px-6 py-3 bg-[#001A33] text-white rounded-md hover:bg-[#0E7490] transition-colors duration-200 font-medium flex items-center justify-center gap-2 min-h-[44px]"
          >
            {job?.applicationUrl ? (
              <>
                <ExternalLink className="w-4 h-4" />
                Apply Now
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Apply via Email
              </>
            )}
          </button>
          <button
            onClick={handleClose}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition-colors duration-200 font-medium min-h-[44px]"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
