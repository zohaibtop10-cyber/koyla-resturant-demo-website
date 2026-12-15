import React from 'react';

export default function FloatingHerbs() {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {/* Top Left Leaf */}
      <div className="absolute top-12 left-[12%] animate-float-1 opacity-90 drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)]">
        <svg width="46" height="46" viewBox="0 0 100 100" fill="none">
          <path 
            d="M20,80 C10,40 50,10 90,20 C85,60 55,90 20,80 Z" 
            fill="url(#leafGrad1)" 
          />
          <path d="M20,80 Q55,50 90,20" stroke="#70b334" strokeWidth="2.5" opacity="0.6" />
          <defs>
            <linearGradient id="leafGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#84cc16" />
              <stop offset="60%" stopColor="#4d7c0f" />
              <stop offset="100%" stopColor="#1e3a07" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Center Top Leaf */}
      <div className="absolute top-8 left-[50%] -translate-x-1/2 animate-float-2 opacity-85">
        <svg width="34" height="34" viewBox="0 0 100 100" fill="none">
          <path 
            d="M30,85 C15,45 60,15 95,25 C85,65 60,95 30,85 Z" 
            fill="url(#leafGrad2)" 
          />
          <defs>
            <linearGradient id="leafGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#65a30d" />
              <stop offset="100%" stopColor="#a3e635" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Right Leaf near Platter */}
      <div className="absolute top-28 right-[8%] animate-float-1 opacity-90 drop-shadow-[0_12px_20px_rgba(0,0,0,0.9)]">
        <svg width="54" height="54" viewBox="0 0 100 100" fill="none" className="transform rotate-45">
          <path 
            d="M20,80 C10,40 50,10 90,20 C85,60 55,90 20,80 Z" 
            fill="url(#leafGrad1)" 
          />
          <path d="M20,80 Q55,50 90,20" stroke="#a3e635" strokeWidth="2" opacity="0.6" />
        </svg>
      </div>

      {/* Bottom Left Floating Basil */}
      <div className="absolute bottom-16 left-[5%] animate-float-2 opacity-75">
        <svg width="38" height="38" viewBox="0 0 100 100" fill="none" className="transform -rotate-30">
          <path 
            d="M20,80 C10,40 50,10 90,20 C85,60 55,90 20,80 Z" 
            fill="url(#leafGrad2)" 
          />
        </svg>
      </div>

      {/* Bottom Right Floating Basil */}
      <div className="absolute bottom-10 right-[15%] animate-float-1 opacity-80">
        <svg width="42" height="42" viewBox="0 0 100 100" fill="none" className="transform rotate-90">
          <path 
            d="M20,80 C10,40 50,10 90,20 C85,60 55,90 20,80 Z" 
            fill="url(#leafGrad1)" 
          />
        </svg>
      </div>
    </div>
  );
}
