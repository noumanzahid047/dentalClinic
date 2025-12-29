'use client';

import { motion } from 'framer-motion';
import {
  Stethoscope,
  Sparkles,
  Sun,
  Target,
  Pin,
  AlignCenter,
  Crown,
  Minus,
  Circle,
  Smile,
  Heart,
  Star,
} from 'lucide-react';
import { SERVICES } from '@/lib/constants';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Stethoscope,
  Sparkles,
  Sun,
  Target,
  Pin,
  AlignCenter,
  Crown,
  Minus,
  Circle,
  Smile,
  Heart,
  Star,
};

export function Services() {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-cyan-600 font-semibold text-sm uppercase tracking-wider">
            Our Services
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-4">
            Comprehensive Dental Care
          </h2>
          <p className="text-gray-600">
            We offer a wide range of dental services to meet all your oral health
            needs with the latest technology and techniques.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {SERVICES.map((service, index) => {
            const Icon = iconMap[service.icon] || Circle;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="group p-6 bg-gray-50 rounded-2xl hover:bg-gradient-to-br hover:from-cyan-500 hover:to-blue-600 transition-all duration-300 cursor-pointer"
              >
                <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                  <Icon className="w-7 h-7 text-cyan-500 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-white mb-2 transition-colors">
                  {service.name}
                </h3>
                <p className="text-sm text-gray-600 group-hover:text-white/80 transition-colors">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
