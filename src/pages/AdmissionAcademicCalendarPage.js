import React, { useState } from 'react';
import { Calendar, Download, CheckCircle2 } from 'lucide-react';

export default function AdmissionAcademicCalendarPage() {
  const [downloadMessage, setDownloadMessage] = useState('');

  const sessions = [
    {
      session: 'January - June 2026 Cycle',
      status: 'Admissions Open',
      events: [
        { date: 'Jan 15, 2026', event: 'Commencement of Online Registrations' },
        { date: 'Feb 28, 2026', event: 'Last Date of Document Verification & Fee Payment' },
        { date: 'Mar 10, 2026', event: 'LMS Orientation & Course Access Activation' },
        { date: 'Mar 15, 2026', event: 'Start of Live Masterclasses & Webinars' },
        { date: 'May 05, 2026', event: 'Continuous Internal Assessment (CIA) Submissions' },
        { date: 'Jun 15 - Jun 30, 2026', event: 'End-Term Proctored Online Examinations' }
      ]
    },
    {
      session: 'July - December 2026 Cycle',
      status: 'Upcoming Cycle',
      events: [
        { date: 'Jun 01, 2026', event: 'Admissions Open for Autumn Batch' },
        { date: 'Aug 15, 2026', event: 'Batch Commencement & Orientation' },
        { date: 'Oct 20, 2026', event: 'Mid-Term Progress & Assignment Reviews' },
        { date: 'Dec 10 - Dec 28, 2026', event: 'End-Term Proctored Online Examinations' }
      ]
    }
  ];

  const handleDownloadSchedule = (sess) => {
    const lines = [
      'GLA ONLINE UNIVERSITY — ACADEMIC CALENDAR',
      `Session: ${sess.session} (${sess.status})`,
      '====================================================',
      ...sess.events.map((item) => `${item.date}  —  ${item.event}`),
      '====================================================',
      'Official Portal: GLA University CDOE, Mathura (NAAC A+)',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GLA-Online-Academic-Calendar-${sess.session.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadMessage(`Downloaded schedule for ${sess.session}.`);
  };

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Schedule & Milestones
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Academic Calendars
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Stay aligned with lecture schedules, assignment deadlines, and online proctored term-end exam dates.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {downloadMessage && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs sm:text-sm font-semibold"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{downloadMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setDownloadMessage('')}
              className="text-xs font-bold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {sessions.map((sess, idx) => (
          <div key={idx} className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 mb-6 border-b border-gray-200 gap-3">
              <div>
                <span className="text-xs font-bold text-[#024b30] uppercase tracking-wide bg-emerald-100 px-3 py-0.5 rounded-full">
                  {sess.status}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 mt-2">
                  {sess.session}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadSchedule(sess)}
                className="px-4 py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
              >
                <Download className="w-4 h-4 text-[#f5b318]" />
                <span>Download Schedule</span>
              </button>
            </div>

            <div className="space-y-4">
              {sess.events.map((e, eIdx) => (
                <div
                  key={eIdx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-white border border-gray-100 hover:border-emerald-200 transition-colors gap-2"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-[#024b30] shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-gray-800">
                      {e.event}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded w-fit sm:w-auto">
                    {e.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
