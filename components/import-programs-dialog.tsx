'use client';

import { useState, useRef } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface ProgramPreview {
  title: string;
  description: string;
  type: string;
  selfPacedPrice: string;
  instructorLedPrice: string;
  isPublished: boolean;
  isFeatured: boolean;
  whatsIncluded: string[] | null;
  thumbnailUrl?: string;
}

interface ImportPreview {
  preview: ProgramPreview[];
  errors: ValidationError[];
  totalRows: number;
  validCount: number;
  errorCount: number;
}

interface ImportProgramsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
}

export function ImportProgramsDialog({
  isOpen,
  onClose,
  onImportSuccess,
}: ImportProgramsDialogProps) {
  const [step, setStep] = useState<'upload' | 'preview' | 'importing'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ created: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setImporting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/admin/programs/import', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process CSV');
      }

      setPreview(data);
      setStep('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process CSV');
    } finally {
      setImporting(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!preview) return;

    setImporting(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/programs/import', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          programs: preview.preview,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to import programs');
      }

      setImportResult({ created: data.created });
      setStep('importing');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import programs');
    } finally {
      setImporting(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setImportResult(null);
    setError(null);
    setStep('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (importResult) {
      onImportSuccess();
    }
    handleReset();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Import Programs from CSV</h2>
                <p className="mt-1 text-sm text-gray-600">
                  {step === 'upload' && 'Upload a CSV file to bulk import programs'}
                  {step === 'preview' && 'Review programs before importing'}
                  {step === 'importing' && 'Import complete'}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
                disabled={importing}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {step === 'upload' && (
            <div className="space-y-6">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-gray-400 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="csv-upload"
                  disabled={importing}
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-gray-600">CSV files only</p>
                </label>
              </div>

              {/* Selected File */}
              {file && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <FileText className="w-8 h-8 text-[#00E5FF] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-600">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
              )}

              {/* CSV Format Instructions */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3">CSV Format</h3>
                <p className="text-xs text-gray-700 mb-3">
                  Your CSV file should include the following columns (case-insensitive):
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="font-medium text-red-600">*</span> title (required)</div>
                  <div><span className="font-medium text-red-600">*</span> description (required)</div>
                  <div><span className="font-medium text-red-600">*</span> type (self_paced, instructor_led, both)</div>
                  <div>selfPacedPrice (number, optional)</div>
                  <div>instructorLedPrice (number, optional)</div>
                  <div>isPublished (true/false, optional)</div>
                  <div>isFeatured (true/false, optional)</div>
                  <div>whatsIncluded (comma-separated, optional)</div>
                  <div>thumbnailUrl (optional)</div>
                </div>
              </div>
            </div>
          )}

          {step === 'preview' && preview && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-900">
                    {preview.validCount} valid programs
                  </span>
                </div>
                {preview.errorCount > 0 && (
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {preview.errorCount} errors
                    </span>
                  </div>
                )}
              </div>

              {/* Validation Errors */}
              {preview.errors.length > 0 && (
                <div className="border border-red-200 rounded-lg overflow-hidden">
                  <div className="bg-red-50 px-4 py-2 border-b border-red-200">
                    <h4 className="text-sm font-medium text-red-800">Validation Errors</h4>
                  </div>
                  <div className="max-h-40 overflow-y-auto">
                    {preview.errors.map((error, index) => (
                      <div
                        key={index}
                        className="px-4 py-2 border-b border-red-100 last:border-b-0 text-sm"
                      >
                        <span className="font-medium text-red-800">Row {error.row}:</span>{' '}
                        <span className="text-red-700">{error.field} - {error.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Table */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                  <h4 className="text-sm font-medium text-gray-900">
                    Programs to Import ({preview.preview.length})
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-gray-900">Title</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-900">Type</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-900">Self-Paced</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-900">Instructor-Led</th>
                        <th className="px-4 py-2 text-left font-medium text-gray-900">Published</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {preview.preview.map((program, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-900">{program.title}</td>
                          <td className="px-4 py-2 text-gray-600">{program.type}</td>
                          <td className="px-4 py-2 text-gray-600">${program.selfPacedPrice}</td>
                          <td className="px-4 py-2 text-gray-600">${program.instructorLedPrice}</td>
                          <td className="px-4 py-2">
                            {program.isPublished ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                Yes
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                No
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {step === 'importing' && importResult && (
            <div className="text-center py-12">
              <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Import Complete!</h3>
              <p className="text-gray-600 mb-6">
                Successfully imported {importResult.created} program{importResult.created !== 1 ? 's' : ''}.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          {step === 'upload' && (
            <>
              <button
                onClick={handleClose}
                disabled={importing}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!file || importing}
                className="px-4 py-2 bg-[#001A33] text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {importing ? 'Processing...' : 'Upload CSV'}
              </button>
            </>
          )}

          {step === 'preview' && (
            <>
              <button
                onClick={handleReset}
                disabled={importing}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 disabled:opacity-50"
              >
                Back
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={importing || preview!.validCount === 0}
                className="px-4 py-2 bg-[#001A33] text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {importing ? 'Importing...' : `Import ${preview!.validCount} Program${preview!.validCount !== 1 ? 's' : ''}`}
              </button>
            </>
          )}

          {step === 'importing' && (
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-[#001A33] text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Done
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
