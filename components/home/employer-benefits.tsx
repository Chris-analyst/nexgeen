import { BarChart3, Building2, Clock, TrendingUp, Users } from 'lucide-react';

export function EmployerBenefits() {
  return (
    <section className="py-16 px-4 bg-background">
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
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-600 text-white mx-auto mb-4">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-blue-600 mb-2">2,500+</h3>
            <p className="text-gray-600">Trained Graduates</p>
          </div>

          {/* Stat 2 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-500 text-white mx-auto mb-4">
              <Building2 className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-blue-600 mb-2">500+</h3>
            <p className="text-gray-600">Hiring Companies</p>
          </div>

          {/* Stat 3 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-400 text-white mx-auto mb-4">
              <Clock className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-blue-600 mb-2">14 Days</h3>
            <p className="text-gray-600">Average Hiring Time</p>
          </div>

          {/* Stat 4 */}
          <div className="text-center">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-blue-700 text-white mx-auto mb-4">
              <TrendingUp className="h-8 w-8" />
            </div>
            <h3 className="text-4xl font-bold text-blue-600 mb-2">95%</h3>
            <p className="text-gray-600">Retention Rate</p>
          </div>
        </div>

        {/* Additional Benefits */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10">
            <div className="bg-blue-600/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-black mb-3">Data-Driven Matching</h3>
            <p className="text-gray-600 leading-relaxed">
              Our algorithm matches your requirements with candidates based on skills,
              experience, and cultural fit preferences.
            </p>
          </div>

          <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10">
            <div className="bg-blue-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Users className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-black mb-3">Curated Talent Pool</h3>
            <p className="text-gray-600 leading-relaxed">
              Every candidate has completed rigorous training and real-world projects,
              ensuring job-ready skills from day one.
            </p>
          </div>

          <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10">
            <div className="bg-blue-400/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Clock className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-black mb-3">Reduced Time-to-Hire</h3>
            <p className="text-gray-600 leading-relaxed">
              Skip the sourcing bottleneck. Access pre-vetted candidates ready to join
              your team and contribute immediately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
