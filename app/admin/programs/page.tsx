'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ImportProgramsDialog } from '@/components/import-programs-dialog';
import { Upload, FolderOpen } from 'lucide-react';
import { AdminProgramsPageSkeleton } from '@/components/admin/admin-skeletons';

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
              Manage your training programs
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setImportDialogOpen(true)}
              variant="outline"
              disabled={deletingProgramId !== null}
            >
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button
              onClick={() => router.push('/admin/programs/new')}
              disabled={deletingProgramId !== null}
            >
              Create Program
            </Button>
          </div>
        </div>

        {/* Programs List */}
        <div className="space-y-4">
          {programs.length === 0 ? (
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
            programs.map((program) => (
              <Card key={program.id} className="p-6">
                <div className="flex items-center justify-between">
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
          )}
        </div>

        {/* Back Button */}
        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard')}
            disabled={deletingProgramId !== null}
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
