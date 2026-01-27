'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Download, CheckCircle, XCircle, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { uploadJobsCSV } from './actions';

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface UploadResult {
  success: boolean;
  message: string;
  successCount: number;
  errorCount: number;
  errors: ValidationError[];
  insertedJobs?: number;
}

export default function JobsUploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.csv')) {
        setResult({
          success: false,
          message: 'Please select a CSV file',
          successCount: 0,
          errorCount: 0,
          errors: []
        });
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setResult(null);

    try {
      const text = await file.text();
      const uploadResult = await uploadJobsCSV(text);
      setResult(uploadResult);
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to upload file',
        successCount: 0,
        errorCount: 0,
        errors: []
      });
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = () => {
    const template = `title,company,location,employment_type,description,requirements,salary_min,salary_max,application_url,application_email
"Senior Software Engineer","Tech Corp","San Francisco, CA","full_time","We are looking for a senior software engineer to join our team.","5+ years of experience in software development","100000","150000","https://example.com/apply","jobs@techcorp.com"
"Product Designer","Design Studio","Remote","contract","Design beautiful user interfaces for our clients.","3+ years of UI/UX experience","80","120","https://example.com/design-jobs","design@designstudio.com"`;

    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jobs-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Upload Jobs CSV</h1>
          <p className="text-gray-600 mt-1">Bulk import job listings from a CSV file</p>
        </div>
        <Button variant="outline" onClick={() => router.push('/admin')}>
          Back to Dashboard
        </Button>
      </div>

      {/* Download Template Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            CSV Template
          </CardTitle>
          <CardDescription>
            Download the template to see the required format and columns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={downloadTemplate} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download CSV Template
          </Button>
        </CardContent>
      </Card>

      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload CSV File
          </CardTitle>
          <CardDescription>
            Upload a CSV file containing job listings. Required columns:{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-sm">
              title, company, location, employment_type, description, requirements
            </code>
            . Optional columns:{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-sm">
              salary_min, salary_max, application_url, application_email
            </code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="csv-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="h-12 w-12 text-gray-400" />
                <span className="text-gray-600">
                  {file ? file.name : 'Click to select a CSV file'}
                </span>
                <span className="text-sm text-gray-500">
                  Maximum file size: 5MB
                </span>
              </label>
            </div>

            {file && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg">
                <FileSpreadsheet className="h-4 w-4" />
                <span className="text-sm font-medium">{file.name}</span>
                <span className="text-sm text-blue-600">
                  ({(file.size / 1024).toFixed(2)} KB)
                </span>
              </div>
            )}

            <Button
              type="submit"
              disabled={!file || isUploading}
              className="w-full"
            >
              {isUploading ? 'Processing...' : 'Upload and Process'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results Card */}
      {result && (
        <Card
          className={
            result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
          }
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              {result.success ? 'Upload Successful' : 'Upload Failed'}
            </CardTitle>
            <CardDescription>{result.message}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.insertedJobs !== undefined && (
              <div className="flex items-center gap-4 p-4 bg-white rounded-lg border">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-semibold text-green-700">
                    {result.insertedJobs} jobs inserted
                  </span>
                </div>
              </div>
            )}

            {result.errorCount > 0 && result.errors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-red-700 font-semibold">
                  <AlertCircle className="h-5 w-5" />
                  Validation Errors ({result.errorCount})
                </div>
                <div className="max-h-64 overflow-y-auto bg-white rounded-lg border p-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-2">Row</th>
                        <th className="text-left py-2 px-2">Field</th>
                        <th className="text-left py-2 px-2">Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.errors.map((error, idx) => (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="py-2 px-2 font-medium">{error.row}</td>
                          <td className="py-2 px-2">{error.field}</td>
                          <td className="py-2 px-2 text-red-600">{error.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.success && (
              <Button onClick={() => router.push('/admin')} className="w-full">
                Return to Dashboard
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
