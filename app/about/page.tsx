import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Target, Eye, Users } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us - NexGeen',
  description: 'Learn about NexGeen\'s mission to transform tech recruitment and training.'
};

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 tracking-tight mb-6">
            About <span className="text-[#0E7490]">NexGeen</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Bridging the gap between tech education and employment. We're transforming how
            companies find talent and how professionals build careers.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Target className="h-12 w-12 text-[#0E7490] mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              To democratize access to tech careers by providing world-class training
              and creating direct pathways to employment opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What We Do</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Training Programs</h3>
              <p className="text-gray-600">
                Comprehensive, project-based training programs designed by industry experts
                to build job-ready skills in the most in-demand technologies.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <Eye className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Candidate Platform</h3>
              <p className="text-gray-600">
                A curated platform where employers can discover skilled, verified talent
                ready to contribute from day one.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <ArrowRight className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Direct Connections</h3>
              <p className="text-gray-600">
                We facilitate direct connections between graduates and employers,
                reducing time-to-hire and ensuring better job matches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Our Story</h2>
          <div className="prose prose-lg max-w-2xl mx-auto">
            <p className="text-gray-600 mb-6">
              NexGeen was founded with a simple observation: while traditional education
              provides foundational knowledge, there's a significant gap between academic
              learning and industry requirements. Employers struggle to find job-ready
              talent, while qualified individuals face barriers to entry.
            </p>
            <p className="text-gray-600 mb-6">
              We set out to bridge this gap by creating an ecosystem where education
              directly leads to employment. Our programs are built with input from hiring
              managers and tech leaders, ensuring our graduates possess exactly the skills
              companies need.
            </p>
            <p className="text-gray-600">
              Today, we're proud to have helped hundreds of graduates launch successful
              tech careers, and we've partnered with companies of all sizes to build
              diverse, skilled teams.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Join Our Community</h2>
          <p className="text-xl text-gray-600 mb-8">
            Whether you're looking to start a tech career or hire skilled talent,
            NexGeen is here to help.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/programs">
              <button className="min-h-[44px] bg-[#0E7490] text-white px-8 py-3 rounded-md font-semibold hover:bg-[#0C6490] transition-colors duration-200 flex items-center gap-2">
                Explore Programs
                <ArrowRight className="h-5 w-5" />
              </button>
            </Link>
            <Link href="/employers">
              <button className="min-h-[44px] border-2 border-[#001A33] text-[#001A33] px-8 py-3 rounded-md font-semibold hover:bg-[#001A33] hover:text-white transition-colors duration-200">
                Partner With Us
              </button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
