'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Building2 } from 'lucide-react';

export function EmployerHero() {
  return (
    <section className="bg-gradient-to-br from-[#001A33] to-[#003366] py-16 md:py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-5 gap-12 items-center">
          {/* Left Side - 60% */}
          <div className="lg:col-span-3 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-6 w-6 text-[#F8FF00]" />
              <span className="text-sm font-semibold text-[#F8FF00] uppercase tracking-wide">
                For Employers
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Hire Top Skilled Talent
            </h1>

            <p className="text-xl text-gray-300 mb-8 max-w-2xl">
              Access our curated database of trained, job-ready developers.
              NexGeen graduates are prepared to make an immediate impact on your team.
            </p>

            {/* Value Propositions */}
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#F8FF00] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-lg">Pre-Vetted Candidates</h3>
                  <p className="text-gray-300 text-sm">
                    All graduates complete rigorous training programs and hands-on projects
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#F8FF00] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-lg">Ready to Deploy</h3>
                  <p className="text-gray-300 text-sm">
                    Practical skills in modern frameworks and best practices
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#F8FF00] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-lg">Risk-Free Hiring</h3>
                  <p className="text-gray-300 text-sm">
                    Review detailed profiles, skills, and project portfolios before engaging
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/employers">
                <button className="min-h-[44px] bg-[#F8FF00] text-[#001A33] px-8 py-3 rounded-md font-semibold hover:bg-[#F8FF00]/90 transition-colors duration-200 flex items-center justify-center gap-2 w-full sm:w-auto">
                  Hire Talent
                  <ArrowRight className="h-5 w-5" />
                </button>
              </Link>
              <button
                onClick={() => window.open('https://cal.com/wizerflow/15min', '_blank')}
                className="min-h-[44px] border-2 border-white text-white px-8 py-3 rounded-md font-semibold hover:bg-white hover:text-[#001A33] transition-colors duration-200 flex items-center justify-center w-full sm:w-auto"
              >
                Book Consultation
              </button>
            </div>
          </div>

          {/* Right Side - 40% - Image/Graphic */}
          <div className="lg:col-span-2 relative">
            <div className="relative rounded-lg overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop"
                alt="Team collaborating on technology projects"
                className="w-full h-auto object-cover"
                width={800}
                height={600}
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#001A33]/20 to-transparent" />
            </div>

            {/* Stats Card */}
            <div className="absolute -bottom-6 -left-6 bg-white rounded-lg p-6 shadow-xl max-w-xs hidden sm:block">
              <div className="flex items-center gap-4">
                <div className="bg-[#00E5FF] rounded-full p-3">
                  <Building2 className="h-6 w-6 text-[#001A33]" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-[#001A33]">500+</p>
                  <p className="text-sm text-gray-600">Companies Hiring</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
