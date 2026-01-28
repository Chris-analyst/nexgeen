'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FiltersBar } from '@/components/admin/filters-bar';
import { useToast } from '@/hooks/use-toast';
import {
  Briefcase,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  status: string;
  createdAt: string;
}

export default function JobsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Fetch jobs on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/jobs');
      if (!response.ok) throw new Error('Failed to fetch jobs');
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load jobs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Master checkbox handler
  const handleMasterSelect = (checked: boolean) => {
    setIsAllSelected(checked);
    if (checked) {
      setSelectedJobs(new Set(jobs.map(job => job.id)));
    } else {
      setSelectedJobs(new Set());
    }
  };

  // Individual checkbox handler
  const handleJobSelect = (jobId: string, checked: boolean) => {
    const newSelection = new Set(selectedJobs);
    if (checked) {
      newSelection.add(jobId);
    } else {
      newSelection.delete(jobId);
    }
    setSelectedJobs(newSelection);
    setIsAllSelected(newSelection.size === jobs.length && jobs.length > 0);
  };

  // Bulk delete handler
  const handleBulkDelete = async () => {
    setDeleteDialogOpen(false);
    setBulkActionLoading(true);

    try {
      const response = await fetch('/api/admin/jobs/bulk', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobIds: Array.from(selectedJobs) }),
      });

      if (!response.ok) throw new Error('Failed to delete jobs');

      const result = await response.json();

      toast({
        title: 'Success',
        description: `Deleted ${result.deletedCount} job(s)`,
      });

      // Refresh jobs list and clear selection
      await fetchJobs();
      setSelectedJobs(new Set());
      setIsAllSelected(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete jobs',
        variant: 'destructive',
      });
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Bulk publish handler
  const handleBulkPublish = async () => {
    setBulkActionLoading(true);

    try {
      const response = await fetch('/api/admin/jobs/bulk', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobIds: Array.from(selectedJobs),
          action: 'publish',
        }),
      });

      if (!response.ok) throw new Error('Failed to publish jobs');

      const result = await response.json();

      toast({
        title: 'Success',
        description: `Published ${result.updatedCount} job(s)`,
      });

      await fetchJobs();
      setSelectedJobs(new Set());
      setIsAllSelected(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to publish jobs',
        variant: 'destructive',
      });
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Bulk unpublish handler
  const handleBulkUnpublish = async () => {
    setBulkActionLoading(true);

    try {
      const response = await fetch('/api/admin/jobs/bulk', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobIds: Array.from(selectedJobs),
          action: 'unpublish',
        }),
      });

      if (!response.ok) throw new Error('Failed to unpublish jobs');

      const result = await response.json();

      toast({
        title: 'Success',
        description: `Unpublished ${result.updatedCount} job(s)`,
      });

      await fetchJobs();
      setSelectedJobs(new Set());
      setIsAllSelected(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to unpublish jobs',
        variant: 'destructive',
      });
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      closed: 'secondary',
      expired: 'destructive',
    };
    return variants[status] || 'outline';
  };

  // Filter jobs based on search and status
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      searchQuery === '' ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || job.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Get counts for filters
  const statusCounts = {
    all: jobs.length,
    active: jobs.filter((j) => j.status === 'active').length,
    closed: jobs.filter((j) => j.status === 'closed').length,
    expired: jobs.filter((j) => j.status === 'expired').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Job Management</h1>
          <p className="text-gray-600 mt-1">
            Manage job listings {selectedJobs.size > 0 && `(${selectedJobs.size} selected)`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => router.push('/admin/jobs/upload')}
          >
            <Briefcase className="h-4 w-4 mr-2" />
            Upload CSV
          </Button>
          <Button onClick={() => router.push('/admin')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Search and Status Filter */}
      <FiltersBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search jobs by title, company, or location..."
        filters={[
          { value: 'all', label: 'All', count: statusCounts.all },
          { value: 'active', label: 'Published', count: statusCounts.active },
          { value: 'closed', label: 'Closed', count: statusCounts.closed },
          { value: 'expired', label: 'Expired', count: statusCounts.expired },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filterLabel="Status:"
      />

      {/* Bulk Action Bar */}
      {selectedJobs.size > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">
                  {selectedJobs.size} job{selectedJobs.size !== 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkPublish}
                  disabled={bulkActionLoading}
                >
                  {bulkActionLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Eye className="h-4 w-4 mr-2" />
                  )}
                  Publish
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkUnpublish}
                  disabled={bulkActionLoading}
                >
                  {bulkActionLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <EyeOff className="h-4 w-4 mr-2" />
                  )}
                  Unpublish
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={bulkActionLoading}
                >
                  {bulkActionLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Jobs</CardTitle>
          <CardDescription>
            View and manage all job listings in the database
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600 mb-4">
                {jobs.length === 0
                  ? 'Upload a CSV file to get started'
                  : 'Try adjusting your search or filter'}
              </p>
              <Button onClick={() => router.push('/admin/jobs/upload')}>
                <Plus className="h-4 w-4 mr-2" />
                Upload Jobs
              </Button>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={isAllSelected}
                        onChange={(e) => handleMasterSelect(e.target.checked)}
                        aria-label="Select all jobs"
                      />
                    </TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredJobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedJobs.has(job.id)}
                          onChange={(e) => handleJobSelect(job.id, e.target.checked)}
                          aria-label={`Select ${job.title}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{job.title}</TableCell>
                      <TableCell>{job.company}</TableCell>
                      <TableCell>{job.location}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {job.employmentType.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(job.status)}>
                          {job.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {formatDate(job.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Are you sure?"
        message={`This will permanently delete ${selectedJobs.size} job${selectedJobs.size !== 1 ? 's' : ''} from the database. This action cannot be undone.`}
        confirmText={`Delete ${selectedJobs.size} job${selectedJobs.size !== 1 ? 's' : ''}`}
        cancelText="Cancel"
        onConfirm={handleBulkDelete}
        onCancel={() => setDeleteDialogOpen(false)}
        variant="danger"
      />
    </div>
  );
}
