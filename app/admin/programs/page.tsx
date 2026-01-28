'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ImportProgramsDialog } from '@/components/import-programs-dialog';
import { Upload, FolderOpen, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { AdminProgramsPageSkeleton } from '@/components/admin/admin-skeletons';
import { FiltersBar } from '@/components/admin/filters-bar';
import { Checkbox } from '@/components/ui/checkbox';

interface Program {
  id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  type: string;
  isPublished: boolean;
}

interface DeleteConfirmation {
  isOpen: boolean;
  programId: string;
  programTitle: string;
}

export default function AdminProgramsPage() {
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingProgramId, setDeletingProgramId] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<DeleteConfirmation>({
    isOpen: false,
    programId: '',
    programTitle: '',
  });
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedPrograms, setSelectedPrograms] = useState<Set<string>>(new Set());
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  useEffect(() => {
    // Feature #240: AbortController to cancel stale requests
    // This prevents late responses from updating state after user navigates away
    const abortController = new AbortController();

    async function loadPrograms() {
      try {
        const response = await fetch('/api/programs', {
          signal: abortController.signal,
        });
        if (response.ok) {
          const data = await response.json();
          setPrograms(data);
        }
      } catch (error) {
        // Feature #240: Ignore aborted requests (user navigated away)
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Request aborted due to navigation');
          return;
        }
        console.error('Failed to load programs:', error);
      } finally {
        // Feature #240: Only update loading state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPrograms();

    // Feature #240: Cleanup function - abort request if component unmounts
    return () => {
      abortController.abort();
    };
  }, []);

  const handleDeleteClick = (programId: string, programTitle: string) => {
    // Prevent double-click: if already deleting this program, ignore
    if (deletingProgramId === programId) {
      return;
    }

    // Set deleting state IMMEDIATELY to prevent double-clicks
    // This happens BEFORE confirmation dialog
    setDeletingProgramId(programId);

    // Show confirmation dialog
    setDeleteConfirmation({
      isOpen: true,
      programId,
      programTitle,
    });
  };

  const handleDeleteConfirm = async () => {
    const { programId, programTitle } = deleteConfirmation;

    // Close dialog
    setDeleteConfirmation({
      isOpen: false,
      programId: '',
      programTitle: '',
    });

    // Note: deletingProgramId is already set in handleDeleteClick

    try {
      const response = await fetch(`/api/programs/${programId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete program');
      }

      // Remove program from state
      setPrograms(programs.filter((p) => p.id !== programId));

      // Show success feedback
      alert(`Successfully deleted "${programTitle}"`);
    } catch (error) {
      console.error('Failed to delete program:', error);
      alert(error instanceof Error ? error.message : 'Failed to delete program');
    } finally {
      // Clear deleting state
      setDeletingProgramId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmation({
      isOpen: false,
      programId: '',
      programTitle: '',
    });

    // Clear deleting state if user cancels
    setDeletingProgramId(null);
  };

  // Master checkbox handler
  const handleMasterSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsAllSelected(checked);
    if (checked) {
      setSelectedPrograms(new Set(filteredPrograms.map(p => p.id)));
    } else {
      setSelectedPrograms(new Set());
    }
  };

  // Individual checkbox handler
  const handleProgramSelect = (programId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    const newSelection = new Set(selectedPrograms);
    if (checked) {
      newSelection.add(programId);
    } else {
      newSelection.delete(programId);
    }
    setSelectedPrograms(newSelection);
    setIsAllSelected(newSelection.size === filteredPrograms.length && filteredPrograms.length > 0);
  };

  // Bulk delete handler
  const handleBulkDelete = async () => {
    setBulkDeleteDialogOpen(false);
    setBulkActionLoading(true);

    try {
      const deletePromises = Array.from(selectedPrograms).map(programId =>
        fetch(`/api/programs/${programId}`, { method: 'DELETE' })
      );

      await Promise.all(deletePromises);

      // Remove deleted programs from state
      setPrograms(programs.filter(p => !selectedPrograms.has(p.id)));
      setSelectedPrograms(new Set());
      setIsAllSelected(false);

      alert(`Successfully deleted ${selectedPrograms.size} program(s)`);
    } catch (error) {
      console.error('Failed to delete programs:', error);
      alert('Failed to delete some programs. Please try again.');
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Filter programs based on search and filters
  const filteredPrograms = programs.filter((program) => {
    const matchesSearch =
      searchQuery === '' ||
      program.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      program.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'published' && program.isPublished) ||
      (statusFilter === 'draft' && !program.isPublished);

    const matchesType =
      typeFilter === 'all' ||
      program.type.toLowerCase() === typeFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesType;
  });

  // Get counts for filters
  const statusCounts = {
    all: programs.length,
    published: programs.filter((p) => p.isPublished).length,
    draft: programs.filter((p) => !p.isPublished).length,
  };

  const typeCounts = {
    all: programs.length,
    self_paced: programs.filter((p) => p.type.toLowerCase() === 'self_paced').length,
    instructor_led: programs.filter((p) => p.type.toLowerCase() === 'instructor_led').length,
  };

  if (loading) {
    return <AdminProgramsPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Programs</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage your training programs {selectedPrograms.size > 0 && `(${selectedPrograms.size} selected)`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setImportDialogOpen(true)}
              variant="outline"
              disabled={deletingProgramId !== null || selectedPrograms.size > 0}
            >
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button
              onClick={() => router.push('/admin/programs/new')}
              disabled={deletingProgramId !== null || selectedPrograms.size > 0}
            >
              Create Program
            </Button>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedPrograms.size > 0 && (
          <Card className="mb-6 border-blue-200 bg-blue-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">
                  {selectedPrograms.size} program{selectedPrograms.size !== 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedPrograms(new Set());
                    setIsAllSelected(false);
                  }}
                  disabled={bulkActionLoading}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setBulkDeleteDialogOpen(true)}
                  disabled={bulkActionLoading}
                >
                  {bulkActionLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Selected
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search programs by title or description..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#001A33] focus:border-transparent"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Status:</span>
              {[
                { value: 'all', label: 'All', count: statusCounts.all },
                { value: 'published', label: 'Published', count: statusCounts.published },
                { value: 'draft', label: 'Draft', count: statusCounts.draft },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    statusFilter === filter.value
                      ? 'bg-[#001A33] text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  {filter.label}
                  {filter.count !== undefined && (
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      statusFilter === filter.value
                        ? 'bg-white/20'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {filter.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Type:</span>
              {[
                { value: 'all', label: 'All Types', count: typeCounts.all },
                { value: 'self_paced', label: 'Self-Paced', count: typeCounts.self_paced },
                { value: 'instructor_led', label: 'Instructor-Led', count: typeCounts.instructor_led },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setTypeFilter(filter.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    typeFilter === filter.value
                      ? 'bg-[#001A33] text-white shadow-md'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  {filter.label}
                  {filter.count !== undefined && (
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      typeFilter === filter.value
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

        {/* Programs List */}
        <div className="space-y-4">
          {filteredPrograms.length === 0 ? (
            <Card className="p-8">
              <EmptyState
                icon={<FolderOpen className="w-16 h-16" strokeWidth={1.5} />}
                title="No programs yet"
                description="Get started by creating your first training program or import existing programs from a CSV file."
                action={{
                  label: "Create Your First Program",
                  href: "/admin/programs/new",
                }}
              />
            </Card>
          ) : (
            <>
              {/* Master Checkbox Row */}
              <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg">
                <Checkbox
                  checked={isAllSelected}
                  onChange={handleMasterSelect}
                  aria-label="Select all programs"
                />
                <span className="text-sm text-gray-600">
                  Select all {filteredPrograms.length} programs
                </span>
              </div>

              {filteredPrograms.map((program) => (
                <Card key={program.id} className={`p-6 ${selectedPrograms.has(program.id) ? 'ring-2 ring-blue-500' : ''}`}>
                  <div className="flex items-center gap-4">
                    {/* Checkbox */}
                    <Checkbox
                      checked={selectedPrograms.has(program.id)}
                      onChange={(e) => handleProgramSelect(program.id, e)}
                      aria-label={`Select ${program.title}`}
                    />

                    {/* Thumbnail */}
                    <div className="flex-shrink-0 mr-6">
                      <div className="w-32 h-24 bg-gradient-to-br from-[#001A33] to-[#00E5FF] rounded-lg overflow-hidden flex items-center justify-center">
                        {program.thumbnailUrl ? (
                          <Image
                            src={program.thumbnailUrl}
                            alt={program.title}
                            width={128}
                            height={96}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            sizes="128px"
                          />
                        ) : (
                          <svg className="w-12 h-12 text-white opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        )}
                      </div>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {program.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                        {program.description}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {program.type}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        program.isPublished
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {program.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 flex gap-2">
                    <Button
                      onClick={() => router.push(`/admin/programs/${program.id}/edit`)}
                      variant="outline"
                      disabled={deletingProgramId === program.id}
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => router.push(`/admin/programs/${program.id}/curriculum/builder`)}
                      variant="outline"
                      disabled={deletingProgramId === program.id}
                    >
                      Build Curriculum
                    </Button>
                    <Button
                      onClick={() => handleDeleteClick(program.id, program.title)}
                      variant="destructive"
                      disabled={deletingProgramId === program.id}
                    >
                      {deletingProgramId === program.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              </Card>
              ))
              }
            </>
          )}
        </div>

        {/* Back Button */}
        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard')}
            disabled={deletingProgramId !== null || bulkActionLoading}
          >
            ← Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmation.isOpen}
        title="Delete Program"
        message={`Are you sure you want to delete "${deleteConfirmation.programTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        variant="danger"
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        title="Delete Selected Programs"
        message={`Are you sure you want to delete ${selectedPrograms.size} program(s)? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteDialogOpen(false)}
        variant="danger"
      />

      {/* Import Dialog */}
      <ImportProgramsDialog
        isOpen={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        onImportSuccess={() => {
          // Reload programs to show newly imported ones
          window.location.reload();
        }}
      />
    </div>
  );
}
