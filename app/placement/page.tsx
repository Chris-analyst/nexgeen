import { UserCheck, Award, TrendingUp, Users, Building2, CheckCircle, MessageSquare } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Placement Services - NexGeen',
  description: 'Get hired by top employers. Create your candidate profile and showcase your skills to 500+ employers looking for NexGeen graduates.',
};

export default function PlacementPage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-primary/80 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">Become a Candidate</h1>
            <p className="text-xl mb-8 text-blue-100">
              Showcase your skills to top employers and land your dream job. Join 1000+ graduates who have
              been hired through our platform.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                href="/sign-up"
                className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2"
              >
                <UserCheck className="w-5 h-5" />
                Create Your Profile
              </Link>
              <Link
                href="/programs"
                className="bg-primary/50 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary/40 transition flex items-center gap-2"
              >
                <Award className="w-5 h-5" />
                View Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-5xl font-black text-primary mb-2">500+</div>
              <p className="text-muted-foreground font-medium">Employers</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-black text-green-500 mb-2">1000+</div>
              <p className="text-muted-foreground font-medium">Graduates Placed</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-black text-purple-500 mb-2">95%</div>
              <p className="text-muted-foreground font-medium">Placement Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-black uppercase tracking-widest text-gradient inline-block">
              Why Create a Candidate Profile?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Stand out from the crowd and connect directly with hiring managers.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <UserCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-black mb-3">Professional Profile</h3>
              <p className="text-muted-foreground leading-relaxed">
                Create a comprehensive profile showcasing your skills, experience, and certifications to
                potential employers.
              </p>
            </div>

            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-green-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Award className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-black mb-3">Showcase Certificates</h3>
              <p className="text-muted-foreground leading-relaxed">
                Display your NexGeen program completion certificates to verify your expertise and
                stand out from other candidates.
              </p>
            </div>

            <div className="group p-8 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10">
              <div className="bg-purple-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-black mb-3">Get Discovered</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our employer partners actively search our candidate database. Get discovered by companies
                looking for your skills.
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
              4 Steps to Get Hired
            </h2>
          </div>

          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 shadow-lg shadow-primary/20">
                1
              </div>
              <h3 className="text-xl font-black mb-3">Complete a Program</h3>
              <p className="text-muted-foreground">
                Enroll in and complete one of our comprehensive training programs to gain in-demand
                skills and earn your certificate.
              </p>
            </div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 shadow-lg shadow-primary/20">
                2
              </div>
              <h3 className="text-xl font-black mb-3">Create Your Profile</h3>
              <p className="text-muted-foreground">
                Build your candidate profile with your resume, skills, experience, and showcase your
                NexGeen certificates.
              </p>
            </div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 shadow-lg shadow-primary/20">
                3
              </div>
              <h3 className="text-xl font-black mb-3">Get Verified</h3>
              <p className="text-muted-foreground">
                Our team verifies your profile and certificates, giving employers confidence in your
                qualifications and skills.
              </p>
            </div>

            <div className="relative bg-background p-8 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center font-black text-xl mb-6 shadow-lg shadow-primary/20">
                4
              </div>
              <h3 className="text-xl font-black mb-3">Get Hired</h3>
              <p className="text-muted-foreground">
                Employers discover your profile, reach out directly, and you land your dream job with
                competitive compensation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-black uppercase tracking-widest text-gradient inline-block">
              Success Stories
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Hear from graduates who landed their dream jobs through NexGeen.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-secondary/50 p-8 rounded-2xl border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="text-muted-foreground mb-6 italic">
                "Within two weeks of creating my profile, I had three interview requests. NexGeen's
                placement service connected me directly with hiring managers."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-primary font-bold">SM</span>
                </div>
                <div>
                  <p className="font-semibold">Sarah M.</p>
                  <p className="text-sm text-muted-foreground">Software Engineer at TechCorp</p>
                </div>
              </div>
            </div>

            <div className="bg-secondary/50 p-8 rounded-2xl border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="text-muted-foreground mb-6 italic">
                "The certificate verification gave me instant credibility. Employers knew I had the
                skills before I even walked into the interview."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                  <span className="text-green-500 font-bold">JR</span>
                </div>
                <div>
                  <p className="font-semibold">James R.</p>
                  <p className="text-sm text-muted-foreground">Full Stack Developer at StartupXYZ</p>
                </div>
              </div>
            </div>

            <div className="bg-secondary/50 p-8 rounded-2xl border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="text-muted-foreground mb-6 italic">
                "I received multiple offers within a month. The placement service is incredible - they
                really advocate for their graduates."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <span className="text-purple-500 font-bold">AL</span>
                </div>
                <div>
                  <p className="font-semibold">Aisha L.</p>
                  <p className="text-sm text-muted-foreground">DevOps Engineer at CloudScale</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-primary/80 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Launch Your Career?</h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of graduates who have successfully landed their dream jobs.
          </p>
          <Link
            href="/sign-up"
            className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Create Your Candidate Profile
          </Link>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-black uppercase tracking-widest text-gradient inline-block">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            <details className="group bg-secondary/30 rounded-lg border border-border/50">
              <summary className="cursor-pointer p-6 font-semibold flex items-center justify-between hover:bg-secondary/50 transition">
                Do I need to complete a NexGeen program to create a profile?
                <CheckCircle className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                While anyone can create a candidate profile, completing a NexGeen program gives you
                verified certificates that significantly increase your visibility and credibility with
                employers.
              </p>
            </details>

            <details className="group bg-secondary/30 rounded-lg border border-border/50">
              <summary className="cursor-pointer p-6 font-semibold flex items-center justify-between hover:bg-secondary/50 transition">
                How do employers find my profile?
                <CheckCircle className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                Employers can search our candidate database by skills, location, employment type, and
                student status. Your profile will appear in relevant searches, and employers can contact
                you directly.
              </p>
            </details>

            <details className="group bg-secondary/30 rounded-lg border border-border/50">
              <summary className="cursor-pointer p-6 font-semibold flex items-center justify-between hover:bg-secondary/50 transition">
                Is my personal information protected?
                <CheckCircle className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                Yes! We use anonymization to protect your privacy. Employers see partial information
                (e.g., "Marcus W******" instead of your full name) until you choose to share your full
                contact details.
              </p>
            </details>

            <details className="group bg-secondary/30 rounded-lg border border-border/50">
              <summary className="cursor-pointer p-6 font-semibold flex items-center justify-between hover:bg-secondary/50 transition">
                How long does it take to get hired?
                <CheckCircle className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                Timeline varies by individual, but many of our graduates receive interview requests
                within 2-4 weeks of creating their profile. Your skills, experience, and the current job
                market all play a role.
              </p>
            </details>

            <details className="group bg-secondary/30 rounded-lg border border-border/50">
              <summary className="cursor-pointer p-6 font-semibold flex items-center justify-between hover:bg-secondary/50 transition">
                Is there a fee for the placement service?
                <CheckCircle className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="px-6 pb-6 text-muted-foreground">
                No! Creating a candidate profile and being discovered by employers is completely free
                for NexGeen graduates. Employers pay to access our talent pool, not candidates.
              </p>
            </details>
          </div>
        </div>
      </section>
    </main>
  );
}
