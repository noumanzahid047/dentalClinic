'use client';

import { motion } from 'framer-motion';
import { CheckCircle, MapPin, Clock, Phone } from 'lucide-react';
import { CLINIC_INFO } from '@/lib/constants';

const highlights = [
  'State-of-the-art dental equipment',
  'Sterilized and hygienic environment',
  'Painless treatment procedures',
  'Affordable pricing for all',
  'Experienced dental professionals',
  'Personalized treatment plans',
];

export function About() {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image Side */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500" />
              <div className="absolute inset-4 bg-white rounded-2xl flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-4xl">🏥</span>
                  </div>
                  <p className="text-gray-500 text-sm">Clinic Interior Image</p>
                </div>
              </div>
            </div>

            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-6 max-w-xs"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-cyan-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Location</p>
                    <p className="text-sm text-gray-600">{CLINIC_INFO.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Working Hours</p>
                    <p className="text-sm text-gray-600">{CLINIC_INFO.workingHours}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Content Side */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-cyan-600 font-semibold text-sm uppercase tracking-wider">
              About Us
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-6">
              Your Trusted Partner for
              <span className="text-cyan-600"> Dental Health</span>
            </h2>
            <p className="text-gray-600 mb-6">
              At {CLINIC_INFO.name}, we believe everyone deserves a healthy,
              beautiful smile. Our clinic combines cutting-edge technology with
              compassionate care to deliver exceptional dental services.
            </p>
            <p className="text-gray-600 mb-8">
              Whether you need a routine checkup or advanced dental procedures,
              our experienced team is here to provide personalized treatment
              tailored to your unique needs.
            </p>

            {/* Highlights */}
            <div className="grid sm:grid-cols-2 gap-4">
              {highlights.map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                  <span className="text-gray-700">{item}</span>
                </motion.div>
              ))}
            </div>

            {/* Contact Quick Info */}
            <div className="mt-8 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                  <Phone className="w-6 h-6 text-cyan-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Call us for appointments</p>
                  <a
                    href={`tel:${CLINIC_INFO.phone.replace(/\s/g, '')}`}
                    className="text-lg font-bold text-cyan-600 hover:text-cyan-700"
                  >
                    {CLINIC_INFO.phone}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
