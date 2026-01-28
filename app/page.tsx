import Link from 'next/link';
import { ArrowRight, Code, Users, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import { EmployerHero } from '@/components/home/employer-hero';
import { EmployerBenefits } from '@/components/home/employer-benefits';
import { StudentHero } from '@/components/home/student-hero';
import { HomeContactForm } from '@/components/home-contact-form';

export const metadata: Metadata = {
  title: 'Home - NexGeen',
  description: 'Transform your tech career with expert-led training programs and connect with top employers.'
};

export default function HomePage() {
  return (
    <main>
      {/* Section 1: Employer Hero */}
      <EmployerHero />

      {/* Section 2: Employer Benefits & Stats */}
      <EmployerBenefits />

      {/* Section 3: Student Hero (Compacted - was original hero) */}
      <StudentHero />

      {/* Features Section */}
      <section id="benefits" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose NexGeen?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <Code className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert-Led Training</h3>
              <p className="text-gray-600">
                Learn from industry experts with years of real-world experience.
                Our curriculum is designed to make you job-ready.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Connect with Employers</h3>
              <p className="text-gray-600">
                Get discovered by top tech companies actively seeking skilled graduates.
                Our candidate database puts you in front of hiring managers.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-[#001A33] text-white mb-4">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Hands-On Projects</h3>
              <p className="text-gray-600">
                Build real-world projects that showcase your skills to employers.
                Graduate with a portfolio that stands out from the crowd.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of graduates who have transformed their careers with NexGeen.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/sign-up">
              <button className="min-h-[44px] bg-[#00E5FF] text-[#001A33] px-8 py-3 rounded-md font-semibold hover:bg-[#00E5FF]/90 transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out">
                Get Started Free
              </button>
            </Link>
            <Link href="/jobs">
              <button className="min-h-[44px] border-2 border-[#001A33] text-[#001A33] px-8 py-3 rounded-md font-semibold hover:bg-[#001A33] hover:text-[#F8FF00] transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out">
                Browse Jobs
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <HomeContactForm />
    </main>
  );
}
