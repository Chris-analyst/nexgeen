'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface OrderFiltersProps {
  currentStartDate?: string;
  currentEndDate?: string;
  currentPreset?: string;
}

export function OrderFilters({ currentStartDate, currentEndDate, currentPreset }: OrderFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [startDate, setStartDate] = useState(currentStartDate || '');
  const [endDate, setEndDate] = useState(currentEndDate || '');

  const applyPresetFilter = (preset: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('preset', preset);
    params.delete('startDate');
    params.delete('endDate');
    router.push(`/admin/orders?${params.toString()}`);
  };

  const applyCustomFilter = () => {
    if (!startDate || !endDate) return;

    const params = new URLSearchParams(searchParams.toString());
    params.delete('preset');
    params.set('startDate', startDate);
    params.set('endDate', endDate);
    router.push(`/admin/orders?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push('/admin/orders');
  };

  const hasActiveFilters = currentPreset || (currentStartDate && currentEndDate);

  return (
    <div className="space-y-4">
      {/* Preset Filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={currentPreset === 'today' ? 'default' : 'outline'}
          size="sm"
          onClick={() => applyPresetFilter('today')}
        >
          Today
        </Button>
        <Button
          variant={currentPreset === 'last7days' ? 'default' : 'outline'}
          size="sm"
          onClick={() => applyPresetFilter('last7days')}
        >
          Last 7 Days
        </Button>
        <Button
          variant={currentPreset === 'last30days' ? 'default' : 'outline'}
          size="sm"
          onClick={() => applyPresetFilter('last30days')}
        >
          Last 30 Days
        </Button>
      </div>

      {/* Custom Date Range */}
      <div className="flex flex-wrap items-end gap-4 pt-4 border-t border-gray-200">
        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <Label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full"
            min={startDate}
          />
        </div>

        <Button onClick={applyCustomFilter} disabled={!startDate || !endDate}>
          Apply Filter
        </Button>

        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        )}
      </div>

      {/* Active Filter Display */}
      {hasActiveFilters && (
        <div className="mt-2 text-sm text-gray-600">
          Active filter:{' '}
          {currentPreset === 'today' && (
            <span className="font-medium">Today</span>
          )}
          {currentPreset === 'last7days' && (
            <span className="font-medium">Last 7 Days</span>
          )}
          {currentPreset === 'last30days' && (
            <span className="font-medium">Last 30 Days</span>
          )}
          {currentStartDate && currentEndDate && !currentPreset && (
            <span className="font-medium">
              {new Date(currentStartDate + 'T00:00:00').toLocaleDateString()} - {new Date(currentEndDate + 'T00:00:00').toLocaleDateString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
