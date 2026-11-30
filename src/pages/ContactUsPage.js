import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { CONTACT_INFO, dispatchLeadSubmission, getMailtoUrl, getWhatsAppUrl } from '../lib/constants.js';

export default function ContactUsPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    program: 'Master of Business Administration (MBA)',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refId, setRefId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const res = await dispatchLeadSubmission({
        name: form.name,
        email: form.email,
        phone: form.phone,
        whatsapp: form.phone,
        program: form.program,
        message: form.message,
        source: form.program.includes('Partner')
          ? 'Agent / Channel Partner Lead Form'
          : 'Contact Us & General Enquiry Desk'
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Submission failed');
      }
      setRefId(res?.referenceId || 'GLA-2026-INQ');
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setForm({ name: '', email: '', phone: '', program: 'Master of Business Administration (MBA)', message: '' });
      }, 5000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send your message. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Get In Touch
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Contact GLA Online University
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Our academic advisors and support desks are available across our Mathura & Greater Noida campuses.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          
          {/* Left Column: Campus Information & Phone/Email Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-black text-[#024b30] uppercase tracking-wider block mb-1">
                Direct Contact Lines
              </span>
              <h2 className="text-2xl font-bold font-heading text-gray-900">
                We’re Here to Assist You
              </h2>
            </div>

            {/* Helpline Card */}
            <div className="bg-emerald-50/60 p-6 rounded-3xl border border-emerald-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#024b30] text-[#f5b318] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold">Direct Admission Helpline (GLA University)</span>
                  <a href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`} className="text-lg font-bold text-[#024b30] block">
                    {CONTACT_INFO.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-emerald-200/60">
                <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold">WhatsApp Admission Desk</span>
                  <a
                    href={getWhatsAppUrl('/contact-us', 'Contact Us Page')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#024b30] block hover:underline"
                  >
                    Chat on WhatsApp (GLA University)
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-emerald-200/60">
                <div className="w-10 h-10 rounded-xl bg-[#024b30] text-[#f5b318] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold">Official Admissions Email</span>
                  <a href={getMailtoUrl('Admission & General Enquiry', 'Contact Us Page')} className="text-sm font-bold text-gray-900 block hover:underline">
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Campus 1: Mathura */}
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 space-y-2">
              <div className="flex items-center gap-2 text-[#024b30] font-bold text-base font-heading">
                <MapPin className="w-5 h-5 text-[#f5b318]" />
                <h3>{CONTACT_INFO.mathuraCampus.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 pl-7 leading-relaxed">
                {CONTACT_INFO.mathuraCampus.address}
              </p>
            </div>

            {/* Campus 2: Greater Noida */}
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 space-y-2">
              <div className="flex items-center gap-2 text-[#024b30] font-bold text-base font-heading">
                <MapPin className="w-5 h-5 text-[#f5b318]" />
                <h3>{CONTACT_INFO.noidaCampus.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 pl-7 leading-relaxed">
                {CONTACT_INFO.noidaCampus.address}
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Query Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xl">
              <div className="mb-6">
                <span className="text-xs font-black text-[#024b30] uppercase tracking-wider block">
                  Online Inquiry
                </span>
                <h3 className="text-2xl font-bold font-heading text-gray-900 mt-1">
                  Send Us a Message
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Fill in your query and an academic mentor will contact you within 2 business hours.
                </p>
              </div>

              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto animate-bounce" />
                  <h4 className="text-xl font-bold text-gray-900">Message Delivered Successfully!</h4>
                  {refId && (
                    <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
                      Reference ID: {refId}
                    </span>
                  )}
                  <p className="text-xs text-gray-600 max-w-sm mx-auto">
                    Thank you, {form.name}. Your lead details have been routed to admissions desk ({CONTACT_INFO.email}). A counselor will contact you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center">
                      {error}
                    </div>
                  )}
                  <div>
                    <label className="block font-semibold text-gray-700 uppercase tracking-wide text-xs mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your complete name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 uppercase tracking-wide text-xs mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="yourname@gmail.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 uppercase tracking-wide text-xs mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit phone number"
                        pattern="[0-9+\-\s()]{10,16}"
                        title="Please enter a valid 10-digit mobile number"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 uppercase tracking-wide text-xs mb-1">
                      Program / Nature of Enquiry *
                    </label>
                    <select
                      value={form.program}
                      onChange={(e) => setForm({ ...form, program: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none bg-white font-medium text-gray-800"
                    >
                      <option value="Master of Business Administration (MBA)">Master of Business Administration (MBA)</option>
                      <option value="Master of Computer Applications (MCA)">Master of Computer Applications (MCA)</option>
                      <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                      <option value="Bachelor of Computer Applications (BCA)">Bachelor of Computer Applications (BCA)</option>
                      <option value="Bachelor of Commerce (Hons.) [B.Com]">Bachelor of Commerce (Hons.) [B.Com]</option>
                      <option value="Agent / Channel Partner Inquiry">Agent / Channel Partner Inquiry</option>
                      <option value="General Admission & Fee Structure Inquiry">General Admission & Fee Structure Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 uppercase tracking-wide text-xs mb-1">
                      Your Query / Message
                    </label>
                    <textarea
                      rows="4"
                      placeholder="Please tell us what information or guidance you are seeking..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-[#024b30] hover:bg-[#013824] disabled:opacity-75 text-white font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider text-xs sm:text-sm"
                  >
                    {isSubmitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#f5b318]" />
                        <span>Send Message to Academic Desk</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
