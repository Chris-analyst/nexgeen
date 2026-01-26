import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Candidate Not Found</h1>
        <p className="text-gray-600 mb-8">
          The candidate profile you're looking for doesn't exist or has been removed.
        </p>
        <Link
          href="/candidates"
          className="inline-block px-6 py-3 bg-[#001A33] text-white rounded-md hover:bg-blue-700 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out font-medium"
        >
          Browse All Candidates
        </Link>
      </div>
    </div>
  );
}
