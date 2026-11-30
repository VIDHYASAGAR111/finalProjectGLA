import React, { useState, useMemo } from 'react';
import { ChevronRight, X, Calendar, MapPin, ChevronDown, Award } from 'lucide-react';
import { eventsList } from '../data/events.js';

export default function EventsPage({ onNavigate }) {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const months = [
    { value: '', label: 'Select Month' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Default featured event (Zinnia Simplifies Insurance)
  const defaultFeatured = useMemo(() => {
    return eventsList.find((e) => e.featured) || eventsList[0];
  }, []);

  // Filtered grid items
  const filteredEvents = useMemo(() => {
    let list = eventsList.filter((e) => !e.featured);
    if (selectedMonth) {
      list = list.filter((e) => String(e.month) === String(selectedMonth));
    }
    return list;
  }, [selectedMonth]);

  // Featured top item (adapts if month filter is selected)
  const featuredEvent = useMemo(() => {
    if (selectedMonth) {
      const monthFeatured =
        eventsList.find((e) => String(e.month) === String(selectedMonth) && e.featured) ||
        eventsList.find((e) => String(e.month) === String(selectedMonth));
      if (monthFeatured) return monthFeatured;
    }
    return defaultFeatured;
  }, [selectedMonth, defaultFeatured]);

  const displayedEvents = filteredEvents.slice(0, visibleCount);
  const hasMore = visibleCount < filteredEvents.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 9);
  };

  const handleOpenDetail = (event) => {
    setSelectedEvent(event);
  };

  const handleCloseModal = () => {
    setSelectedEvent(null);
  };

  return (
    <div className="bg-white min-h-screen text-[#1a1a1a] font-sans pb-16">
      {/* Top Header Banner with Green Background Image (as shown in user screenshot) */}
      <section className="relative w-full overflow-hidden bg-[#0d4a2b] min-h-[200px] sm:min-h-[240px] md:min-h-[270px] flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <img
            src="/news-events/news-events-banner.webp"
            alt="News and Events"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle green tint overlay to ensure optimal contrast */}
          <div className="absolute inset-0 bg-[#0d4a2b]/30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 text-center py-12 sm:py-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[44px] font-bold text-white tracking-tight">
            News and Events
          </h1>
        </div>
      </section>

      {/* SECTION 1: Top Featured Happening (as shown in Screenshot 1) */}
      <section className="pt-8 sm:pt-12 pb-10 sm:pb-16 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left Column */}
            <div className="lg:col-span-4 flex flex-col justify-between pt-2">
              <div>
                {/* Month Dropdown */}
                <div className="relative mb-10 sm:mb-14">
                  <div className="relative inline-block w-full max-w-[240px]">
                    <select
                      id="month"
                      name="month"
                      value={selectedMonth}
                      onChange={(e) => {
                        setSelectedMonth(e.target.value);
                        setVisibleCount(12);
                      }}
                      className="w-full appearance-none bg-white border border-gray-300 rounded px-4 py-2.5 pr-10 text-[14px] text-gray-700 font-normal shadow-2xs hover:border-[#436f40] focus:outline-none focus:border-[#436f40] cursor-pointer transition-colors"
                    >
                      {months.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* News Title with gray bottom divider */}
                <div className="border-b border-gray-200 pb-5 mb-5 mr-4 sm:mr-10">
                  <h2
                    onClick={() => handleOpenDetail(featuredEvent)}
                    className="text-[19px] sm:text-[21px] font-normal text-gray-900 leading-snug cursor-pointer hover:text-[#436f40] transition-colors"
                  >
                    {featuredEvent.title}
                  </h2>
                </div>

                {/* News Date in Green */}
                <div className="mb-10 sm:mb-14">
                  <p className="text-[16px] font-medium text-[#436f40]">
                    {featuredEvent.rawDate || featuredEvent.date}
                  </p>
                </div>
              </div>

              {/* Arrow Button & Yellow Accent Line */}
              <div className="relative flex items-center pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenDetail(featuredEvent)}
                  aria-label="View featured event details"
                  className="w-8 h-8 sm:w-9 sm:h-9 border border-[#436f40] flex items-center justify-center text-[#436f40] hover:bg-[#436f40] hover:text-white transition-colors shrink-0 bg-white cursor-pointer group"
                >
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <div className="h-[2px] bg-[#F9CE3A] flex-1 ml-4 rounded-full" />
              </div>
            </div>

            {/* Right Column: Featured Image */}
            <div className="lg:col-span-8">
              <div
                onClick={() => handleOpenDetail(featuredEvent)}
                className="overflow-hidden rounded-lg cursor-pointer group shadow-xs bg-gray-50"
              >
                <img
                  src={featuredEvent.image}
                  alt={featuredEvent.title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/news-events/featured-zinnia.webp';
                  }}
                  className="w-full h-auto max-h-[480px] object-cover rounded-lg group-hover:scale-[1.01] transition-transform duration-500"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 3-Column Events Grid (as shown in Screenshots 2 & 3) */}
      <section className="py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          {/* Top Yellow Dividers above the 3 columns (matching Screenshot 2 & 3) */}
          <div className="hidden lg:grid grid-cols-3 gap-10 mb-8">
            <div className="h-[2px] bg-[#F9CE3A] w-full" />
            <div className="h-[2px] bg-[#F9CE3A] w-full" />
            <div className="h-[2px] bg-[#F9CE3A] w-full" />
          </div>

          {displayedEvents.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
              <Calendar className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 font-medium text-base">
                No events found for the selected month.
              </p>
              <button
                onClick={() => setSelectedMonth('')}
                className="mt-4 px-5 py-2 bg-[#436f40] text-white text-xs font-bold rounded-lg hover:bg-[#345732] transition-colors cursor-pointer"
              >
                View All Events
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-12">
              {displayedEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="relative flex flex-col justify-between group cursor-pointer"
                  onClick={() => handleOpenDetail(evt)}
                >
                  <div>
                    {/* Top yellow line on mobile/tablet */}
                    <div className="lg:hidden h-[2px] bg-[#F9CE3A] w-full mb-4" />

                    {/* Image */}
                    <div className="overflow-hidden rounded-lg aspect-[4/3] bg-gray-100 shadow-2xs">
                      <img
                        src={evt.image}
                        alt={evt.title}
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/news-events/featured-zinnia.webp';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Figcaption with date, title and arrow button */}
                    <div className="pt-4 pb-2 flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h6 className="text-[15px] sm:text-[16px] text-[#c09742] font-normal mb-1">
                          {evt.date}
                        </h6>
                        <h5 className="text-[15px] sm:text-[16px] text-gray-900 font-normal leading-snug group-hover:text-[#436f40] transition-colors">
                          {evt.title}
                        </h5>
                      </div>

                      {/* Square outline chevron box (as shown in Screenshots) */}
                      <div className="shrink-0 pt-0.5">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 border border-[#436f40] flex items-center justify-center text-[#436f40] group-hover:bg-[#436f40] group-hover:text-white transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Yellow Accent Line (as shown in Screenshots 2 & 3) */}
                  <div className="h-[2px] bg-[#F9CE3A] w-full mt-4" />
                </div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {hasMore && (
            <div className="mt-14 text-center">
              <button
                type="button"
                onClick={handleLoadMore}
                className="px-8 py-3 bg-[#436f40] text-white text-sm font-semibold rounded-md hover:bg-[#325630] transition-all shadow-sm hover:shadow-md cursor-pointer"
              >
                Load More Events
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Detail Modal - No external links, strictly internal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-[#c09742]">
                GLA Online News & Events
              </span>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5">
              <div className="rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/news-events/featured-zinnia.webp';
                  }}
                  className="w-full h-auto max-h-80 object-cover"
                />
              </div>

              <div>
                <div className="flex items-center gap-3 text-sm text-[#436f40] font-medium mb-2">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#c09742]" />
                    {selectedEvent.date}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <MapPin className="w-4 h-4 text-[#436f40]" />
                    GLA University Campus & CDOE
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                  {selectedEvent.title}
                </h3>
              </div>

              <div className="border-t border-gray-100 pt-4 text-sm text-gray-600 leading-relaxed">
                <p>
                  {selectedEvent.description ||
                    `Official event coverage for "${selectedEvent.title}" conducted at GLA University, featuring expert sessions, corporate networking, and faculty leadership.`}
                </p>
                <p className="mt-3">
                  GLA Online Centre for Distance and Online Education (CDOE) connects learners with active placement drives, career workshops, and executive conclaves.
                </p>
              </div>

              <div className="bg-[#fcfaf4] border border-[#f5b318]/30 rounded-xl p-4 flex items-start gap-3">
                <Award className="w-5 h-5 text-[#c09742] shrink-0 mt-0.5" />
                <div className="text-xs text-gray-700">
                  <span className="font-bold text-gray-900 block mb-0.5">
                    Verified GLA University Event Bulletin
                  </span>
                  Official coverage archived by the Centre for Distance & Online Education (CDOE).
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-5 py-2 bg-[#436f40] hover:bg-[#345732] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
