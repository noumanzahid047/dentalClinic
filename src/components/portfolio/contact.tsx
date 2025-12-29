'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { CLINIC_INFO } from '@/lib/constants';
import { InquiryForm } from './inquiry-form';

const contactInfo = [
  {
    icon: MapPin,
    title: 'Visit Us',
    content: CLINIC_INFO.address,
  },
  {
    icon: Phone,
    title: 'Call Us',
    content: CLINIC_INFO.phone,
    href: `tel:${CLINIC_INFO.phone.replace(/\s/g, '')}`,
  },
  {
    icon: Clock,
    title: 'Working Hours',
    content: CLINIC_INFO.workingHours,
  },
  {
    icon: Mail,
    title: 'Email Us',
    content: CLINIC_INFO.email,
    href: `mailto:${CLINIC_INFO.email}`,
  },
];

export function Contact() {
  return (
    <section id="contact" className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-cyan-600 font-semibold text-sm uppercase tracking-wider">
            Contact Us
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-4">
            Book Your Appointment Today
          </h2>
          <p className="text-gray-600">
            Have questions or ready to schedule your visit? Fill out the form below
            and we&apos;ll get back to you shortly.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-12">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-6"
          >
            {contactInfo.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">{item.title}</h4>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-gray-600 hover:text-cyan-600 transition-colors"
                    >
                      {item.content}
                    </a>
                  ) : (
                    <p className="text-gray-600">{item.content}</p>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Map Placeholder */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="h-48 bg-gradient-to-br from-cyan-100 to-blue-100 rounded-xl flex items-center justify-center"
            >
              <div className="text-center">
                <MapPin className="w-8 h-8 text-cyan-500 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Map Integration</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-3"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Send Us a Message
              </h3>
              <InquiryForm />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
