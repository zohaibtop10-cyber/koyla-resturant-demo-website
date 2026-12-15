import React from 'react';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { InstagramIcon, FacebookIcon, YoutubeIcon, TwitterIcon } from '../SocialIcons';
import { lumiereData } from '../../data/restaurantData';

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#050508] border-t border-white/10 pt-16 pb-8 text-gray-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/5">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col items-start">
              <span className="font-serif text-2xl font-extrabold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
                LUMIÈRE
              </span>
              <div className="flex items-center gap-2 -mt-0.5">
                <span className="text-[8px] uppercase tracking-[0.25em] text-amber-400 font-semibold">
                  THE ART OF TASTE
                </span>
                <span className="h-[1px] w-2 bg-amber-500/50"></span>
                <span className="text-[8px] uppercase tracking-[0.25em] text-red-500 font-bold">
                  LOVE AT FIRST BITE
                </span>
              </div>
            </div>

            <p className="text-gray-400 text-xs leading-relaxed max-w-sm">
              {lumiereData.footer.description} Join us for an enchanting culinary journey crafted with artisanal devotion.
            </p>

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500 hover:text-black flex items-center justify-center transition-colors">
                <InstagramIcon size={15} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500 hover:text-black flex items-center justify-center transition-colors">
                <FacebookIcon size={15} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500 hover:text-black flex items-center justify-center transition-colors">
                <YoutubeIcon size={15} />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 hover:bg-amber-500 hover:text-black flex items-center justify-center transition-colors">
                <TwitterIcon size={15} />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-4">
              QUICK LINKS
            </h4>
            <ul className="space-y-2.5">
              {lumiereData.footer.columns[0].links.map((link) => (
                <li key={link}>
                  <a href={`#${link.toLowerCase().replace(/\s+/g, '')}`} className="hover:text-amber-400 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Our Menu */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-4">
              OUR MENU
            </h4>
            <ul className="space-y-2.5">
              {lumiereData.footer.columns[1].links.map((link) => (
                <li key={link}>
                  <a href="#menu" className="hover:text-amber-400 transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact & Hours */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-4">
              CONTACT US
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <span>{lumiereData.footer.contact.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock size={15} className="text-amber-500 flex-shrink-0" />
              <span>{lumiereData.footer.contact.orderHours}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone size={15} className="text-amber-500 flex-shrink-0" />
              <span>{lumiereData.footer.contact.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail size={15} className="text-amber-500 flex-shrink-0" />
              <span>{lumiereData.footer.contact.email}</span>
            </div>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-gray-500">
            © 2025 Lumière Restaurant. All Rights Reserved. Crafted for fine dining excellence.
          </p>

          {/* Payment Badges */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider mr-1">WE ACCEPT:</span>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 bg-[#181824] rounded text-[10px] font-bold text-blue-400 border border-white/5">VISA</span>
              <span className="px-2 py-0.5 bg-[#181824] rounded text-[10px] font-bold text-red-400 border border-white/5">MC</span>
              <span className="px-2 py-0.5 bg-[#181824] rounded text-[10px] font-bold text-sky-400 border border-white/5">AMEX</span>
              <span className="px-2 py-0.5 bg-[#181824] rounded text-[10px] font-bold text-blue-500 border border-white/5">PAYPAL</span>
              <span className="px-2 py-0.5 bg-[#181824] rounded text-[10px] font-bold text-white border border-white/5">APPLE PAY</span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
