'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateWithTimezone } from '@/lib/utils/date-format';
import type { Certificate } from '@/lib/db/schema';
import { useEffect, useState } from 'react';
import { getUserCertificates } from '@/lib/actions/certificates';

interface CertificatesDisplayProps {
  userId: string;
}

interface CertificateWithProgram extends Certificate {
  program?: {
    id: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
  };
}

export function CertificatesDisplay({ userId }: CertificatesDisplayProps) {
  const [certificates, setCertificates] = useState<CertificateWithProgram[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCertificates() {
      try {
        setLoading(true);
        const data = await getUserCertificates();
        setCertificates(data);
      } catch (error) {
        console.error('Failed to load certificates:', error);
      } finally {
        setLoading(false);
      }
    }

    loadCertificates();
  }, [userId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-2">
            No certificates yet
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Complete a program to earn your first certificate!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {certificates.map((certificate) => (
        <Card
          key={certificate.id}
          className="hover:shadow-lg transition-shadow duration-200"
        >
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg mb-1">
                  {certificate.program?.title || 'Certificate'}
                </CardTitle>
                {certificate.program && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {certificate.program.description}
                  </p>
                )}
              </div>
              <div className="ml-2">
                <svg
                  className="w-8 h-8 text-yellow-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              {/* Issued Date - THIS IS THE KEY FIELD FOR FEATURE #231 */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Issued on
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {formatDateWithTimezone(certificate.issuedAt)}
                </p>
              </div>

              {/* Certificate ID */}
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Certificate ID: {certificate.id.slice(0, 8)}...
              </p>

              {/* Download/View Certificate Button */}
              <button
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                onClick={() => {
                  // In a real implementation, this would download or view the PDF
                  console.log('Download certificate:', certificate.certificateUrl);
                }}
              >
                Download Certificate
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
