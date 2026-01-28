'use client';

import { useInView } from 'framer-motion';
import { motion, useAnimation } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { Users, Award, Building2 } from 'lucide-react';

const benefits = [
  {
    icon: Users,
    title: 'Pre-Vetted, Job-Ready Candidates',
    description: 'Every candidate in our pool has completed rigorous training programs and practical assessments, ensuring they\'re ready to contribute from day one.'
  },
  {
    icon: Award,
    title: 'Industry-Tested Skills',
    description: 'Our curriculum is designed with input from leading tech companies, ensuring graduates possess the most in-demand skills and technologies.'
  },
  {
    icon: Building2,
    title: 'Direct Access to Graduates',
    description: 'Skip the recruitment agencies and connect directly with motivated, trained professionals who are actively seeking opportunities.'
  }
];

const stats = [
  { value: '500+', label: 'Graduates' },
  { value: '95%', label: 'Placement Rate' },
  { value: '30+', label: 'Tech Companies' }
];

export function EmployerBenefitsSection() {
  const controls = useAnimation();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0
    }
  };

  const statsVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-background to-secondary/20" ref={ref}>
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            Why Partner With NexGeen?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We connect forward-thinking companies with exceptional talent trained in the latest technologies and best practices.
          </p>
        </motion.div>

        {/* Benefits Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={controls}
          className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16"
        >
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                transition={{
                  duration: 0.6,
                  ease: [0.25, 0.4, 0.25, 1]
                }}
                className="group p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10"
              >
                <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-foreground">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Stats Row */}
        <motion.div
          variants={statsVariants}
          initial="hidden"
          animate={controls}
          transition={{
            duration: 0.6,
            delay: 0.6,
            ease: [0.25, 0.4, 0.25, 1]
          }}
          className="max-w-4xl mx-auto"
        >
          <div className="grid grid-cols-3 gap-8 py-12 border-t border-b border-border/50">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
