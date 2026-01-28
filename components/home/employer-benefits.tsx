import { BarChart3, Building2, Clock, TrendingUp, Users } from 'lucide-react';

export function EmployerBenefits() {
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Companies Partner With NexGeen
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We bridge the gap between talented graduates and leading tech companies,
            making hiring faster, smarter, and more effective.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Stat 1 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-[#001A33] text-white mx-auto mb-4">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-[#001A33] mb-2">2,500+</h3>
            <p className="text-gray-600">Trained Graduates</p>
          </div>

          {/* Stat 2 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-[#00E5FF] text-[#001A33] mx-auto mb-4">
              <Building2 className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-[#001A33] mb-2">500+</h3>
            <p className="text-gray-600">Hiring Companies</p>
          </div>

          {/* Stat 3 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-[#F8FF00] text-[#001A33] mx-auto mb-4">
              <Clock className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-[#001A33] mb-2">14 Days</h3>
            <p className="text-gray-600">Average Hiring Time</p>
          </div>

          {/* Stat 4 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-[#001A33] text-white mx-auto mb-4">
              <TrendingUp className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-[#001A33] mb-2">95%</h3>
            <p className="text-gray-600">Retention Rate</p>
          </div>
        </div>

        {/* Additional Benefits */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="bg-gray-50 p-6 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="h-6 w-6 text-[#0E7490]" />
              <h3 className="text-lg font-semibold text-gray-900">Data-Driven Matching</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Our algorithm matches your requirements with candidates based on skills,
              experience, and cultural fit preferences.
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <Users className="h-6 w-6 text-[#0E7490]" />
              <h3 className="text-lg font-semibold text-gray-900">Curated Talent Pool</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Every candidate has completed rigorous training and real-world projects,
              ensuring job-ready skills from day one.
            </p>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="h-6 w-6 text-[#0E7490]" />
              <h3 className="text-lg font-semibold text-gray-900">Reduced Time-to-Hire</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Skip the sourcing bottleneck. Access pre-vetted candidates ready to join
              your team and contribute immediately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
