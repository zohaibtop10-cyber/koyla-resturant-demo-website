import React from 'react';
import StorySection from './StorySection';
import AtmosphereGallery from './AtmosphereGallery';
import ReservationBanner from './ReservationBanner';
import TestimonialsSection from './TestimonialsSection';

export default function LumiereStoryAndTeam({ onOpenReserve, onSelectDish, onNavigateGallery, cms }) {
  return (
    <div id="lumiere-editorial" className="bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black">
      {/* 1. Brand Story */}
      <StorySection cms={cms} />

      {/* 2. Staggered 9-Photo Atmosphere Gallery with Lightbox */}
      <AtmosphereGallery onNavigateGallery={onNavigateGallery} cms={cms} />

      {/* 3. High-Impact Reservation CTA Banner */}
      <ReservationBanner onOpenReserve={onOpenReserve} cms={cms} />

      {/* 4. Guest Testimonials with Offset Layout & Bottom Fade */}
      <TestimonialsSection cms={cms} />
    </div>
  );
}

export {
  StorySection,
  AtmosphereGallery,
  ReservationBanner,
  TestimonialsSection,
};
