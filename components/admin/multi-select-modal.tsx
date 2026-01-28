'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { X, Search, Check } from 'lucide-react';

interface SelectableItem {
  id: string;
  title: string;
  description?: string;
  [key: string]: any;
}

interface MultiSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: SelectableItem[];
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  onConfirm: () => void;
  loading?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export function MultiSelectModal({
  isOpen,
  onClose,
  title,
  items,
  selectedIds,
  onSelect,
  onConfirm,
  loading = false,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No items found',
}: MultiSelectModalProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items based on search query
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return items;
    }

    const query = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
    );
  }, [items, searchQuery]);

  // Toggle item selection
  const toggleItem = (itemId: string) => {
    if (selectedIds.includes(itemId)) {
      onSelect(selectedIds.filter((id) => id !== itemId));
    } else {
      onSelect([...selectedIds, itemId]);
    }
  };

  // Select all filtered items
  const selectAllFiltered = () => {
    const filteredIds = filteredItems.map((item) => item.id);
    const newSelected = [
      ...new Set([...selectedIds, ...filteredIds]),
    ];
    onSelect(newSelected);
  };

  // Deselect all
  const deselectAll = () => {
    onSelect([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{title}</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={loading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              disabled={loading}
            />
          </div>

          {/* Selection Controls */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-sm text-gray-600">
              {selectedIds.length} selected
            </span>
            <div className="flex-1" />
            <Button
              variant="ghost"
              size="sm"
              onClick={selectAllFiltered}
              disabled={loading || filteredItems.length === 0}
            >
              Select All ({filteredItems.length})
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={deselectAll}
              disabled={loading || selectedIds.length === 0}
            >
              Deselect All
            </Button>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">{emptyMessage}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredItems.map((item) => {
                const isSelected = selectedIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {/* Checkbox */}
                    <div className="flex-shrink-0 mt-1">
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          isSelected
                            ? 'bg-blue-500 border-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {isSelected && (
                          <Check className="h-3 w-3 text-white" />
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading || selectedIds.length === 0}
          >
            {loading ? 'Adding...' : `Add ${selectedIds.length} Item${selectedIds.length !== 1 ? 's' : ''}`}
          </Button>
        </div>
      </Card>
    </div>
  );
}
