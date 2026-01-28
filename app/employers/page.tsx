import { Calendar, Users, CheckCircle, Target, Briefcase } from 'lucide-react';
import type { Metadata } from 'next';
import { ScrollToContactButton } from '@/components/scroll-to-contact-button';
import { ContactForm } from '@/components/contact-form';
import { EmployerBenefitsSection } from '@/components/employer-benefits-section';

export const metadata: Metadata = {
  title: 'Employers - NexGeen',
  description: 'Connect with our skilled graduates who have completed comprehensive training programs in various engineering disciplines.',
};

export default function EmployersPage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">Hire Top Engineering Talent</h1>
            <p className="text-xl mb-8 text-blue-100">
              Connect with our skilled graduates who have completed comprehensive training programs
              in various engineering disciplines.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {/* CTA Button 1: Book Consultation */}
              <a
                href="https://cal.com/wizerflow/15min"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Book Consultation
              </a>

              {/* CTA Button 2: View Candidates */}
              <a
                href="/candidates"
                className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition flex items-center gap-2"
              >
                <Users className="w-5 h-5" />
                View Candidates
              </a>

              {/* CTA Button 3: Contact Us - Scrolls to contact form */}
              <ScrollToContactButton />
            </div>
          </div>
        </div>
      </section>

      {/* Employer Benefits Section with Scroll Reveal Animation */}
      <EmployerBenefitsSection />

      {/* Why Hire NexGeen Graduates Section */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-black uppercase tracking-widest text-gradient inline-block">
              Why Hire NexGeen Graduates?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We bridge the gap between academic theory and industrial practice.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-black mb-3">Industry-Ready Skills</h3>
              <p className="text-muted-foreground leading-relaxed">
                Practical, hands-on training that prepares graduates for real-world engineering challenges
                from day one.
              </p>
            </div>

            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-green-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Target className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-black mb-3">Verified Expertise</h3>
              <p className="text-muted-foreground leading-relaxed">
                Certificate badges verify completion of comprehensive training programs in specific
                engineering domains.
              </p>
            </div>

            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-purple-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-black mb-3">Diverse Talent Pool</h3>
              <p className="text-muted-foreground leading-relaxed">
                Access candidates across multiple engineering disciplines with varying levels of expertise
                and experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-widest text-gradient inline-block">
              How It Works
            </h2>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border -translate-y-1/2 hidden md:block"></div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm z-10 text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 mx-auto shadow-lg shadow-primary/20">
                1
              </div>
              <h3 className="text-xl font-black mb-3">Browse Candidates</h3>
              <p className="text-muted-foreground text-sm">
                Explore our public candidate directory to find professionals with the skills and expertise
                your company needs.
              </p>
            </div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm z-10 text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 mx-auto shadow-lg shadow-primary/20">
                2
              </div>
              <h3 className="text-xl font-black mb-3">Book Consultation</h3>
              <p className="text-muted-foreground text-sm">
                Schedule a free consultation to discuss your hiring needs and learn more about our talent
                pool.
              </p>
            </div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm z-10 text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 mx-auto shadow-lg shadow-primary/20">
                3
              </div>
              <h3 className="text-xl font-black mb-3">Connect & Hire</h3>
              <p className="text-muted-foreground text-sm">
                We'll help you connect with qualified candidates and facilitate the hiring process.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ready to Find Your Next Engineer Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Next Engineer?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Book a free consultation today and discover the right talent for your team.
          </p>
          <a
            href="https://cal.com/wizerflow/15min"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Schedule Free Consultation
          </a>
        </div>
      </section>

      {/* Contact Form Section */}
      <ContactForm />
    </main>
  );
}
