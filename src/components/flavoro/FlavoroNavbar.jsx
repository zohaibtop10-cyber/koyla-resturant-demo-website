import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, X, Calendar, ArrowRight, Menu, MapPin } from 'lucide-react';
import { sound } from '../../utils/audio';
import { MENU_ITEMS } from './FullMenuCatalog';

export default function FlavoroNavbar({
  onOpenBooking,
  onOpenInfo,
  onOpenCart,
  cartCount = 0,
  currentPath = '/',
  onNavigate,
  onAddToCart,
  cms,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState('home');

  // Real-time scroll spy for active navigation item & backdrop style
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      if (currentPath === '/') {
        const scrollPos = window.scrollY + 200;
        const contactEl = document.getElementById('contact');
        const aboutEl = document.getElementById('about');
        const menuEl = document.getElementById('menu');

        if (contactEl && scrollPos >= contactEl.offsetTop) {
          setActiveSectionId('contact');
        } else if (aboutEl && scrollPos >= aboutEl.offsetTop) {
          setActiveSectionId('about');
        } else if (menuEl && scrollPos >= menuEl.offsetTop) {
          setActiveSectionId('menu');
        } else {
          setActiveSectionId('home');
        }
      } else {
        const clean = currentPath.replace('/', '');
        setActiveSectionId(clean || 'home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered dishes for quick search overlay
  const searchResults = searchQuery.trim() === ''
    ? []
    : (MENU_ITEMS || []).filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6);

  // Complete multi-page site navigation (from CMS)
  const navLinks = (cms?.navbar?.links && cms.navbar.links.length > 0)
    ? cms.navbar.links
    : [
        { label: 'Home', path: '/', id: 'home' },
        { label: 'Menu', path: '/menu', id: 'menu' },
        { label: 'Offers', path: '/offers', id: 'offers' },
        { label: 'Gallery', path: '/gallery', id: 'gallery' },
        { label: 'About', path: '/about', id: 'about' },
        { label: 'Chef', path: '/chefs', id: 'chefs' },
        { label: 'Blog', path: '/blog', id: 'blog' },
        { label: 'Track Order', path: '/track-order', id: 'track-order' },
        { label: 'Contact Us', path: '/contact', id: 'contact' },
      ];

  const handleLinkClick = (item) => {
    sound.playPop();
    setDrawerOpen(false);
    setActiveSectionId(item.id);

    if (item.action) {
      item.action();
      return;
    }

    if (item.path) {
      if (item.path === currentPath) {
        if (item.hash) {
          const target = document.querySelector(item.hash);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        if (onNavigate) {
          onNavigate(item.path, item.hash || '');
        } else {
          window.location.href = item.path + (item.hash || '');
        }
      }
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    sound.playPop();
    setActiveSectionId('home');
    if (currentPath !== '/') {
      if (onNavigate) {
        onNavigate('/', '');
      } else {
        window.location.href = '/';
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* =======================================================================
          TOP FIXED NAVBAR (Z-50, Full-Width, Crystal-Clear Contrast)
      ======================================================================= */}
      <header
        className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-6 md:px-10 h-20 flex items-center justify-between transition-all duration-300 select-none ${
          isScrolled
            ? 'bg-[#070504]/96 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.85)]'
            : 'bg-[#070504]/70 backdrop-blur-md border-b border-white/[0.06]'
        }`}
      >
        {/* -------------------------------------------------------------------
            LEFT: CHEF HAT LOGO & FLAVORO RESTAURANT BRAND (Image 1 Style)
        ------------------------------------------------------------------- */}
        <a
          href="/"
          onClick={handleLogoClick}
          className="group flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none"
        >
          {cms?.navbar?.logoUrl ? (
            <img
              src={cms.navbar.logoUrl}
              alt={cms?.navbar?.brandLabel || 'Flavoro'}
              className="h-10 w-auto max-w-[155px] rounded-xl object-contain border border-white/15 bg-black/30 p-0.5"
            />
          ) : (
            <div className="relative flex items-center justify-center">
              <svg
                viewBox="0 0 48 48"
                className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-[0_0_12px_rgba(255,85,0,0.65)] group-hover:scale-105 transition-transform"
                fill="none"
              >
                {/* Chef Hat Cloud Outline */}
                <path
                  d="M13 16C13 11 16.8 8.5 20.5 9.5C22 7.2 26 7.2 27.5 9.5C31.2 8.5 35 11 35 16C35 18.5 33.2 20.2 31 20.6H17C14.8 20.2 13 18.5 13 16Z"
                  stroke="#FF5500"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Fork Cutlery on Left */}
                <path
                  d="M18 23V38M15 23V28C15 29.8 16.3 31 18 31C19.7 31 21 29.8 21 28V23"
                  stroke="#FF5500"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Knife / Spoon Cutlery on Right */}
                <path
                  d="M30 30V38M30 23C28 23 26.8 24.8 26.8 27C26.8 29.2 28 30 30 30C32 30 33.2 29.2 33.2 27C33.2 24.8 32 23 30 23Z"
                  stroke="#FFA000"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Sparkle Embers */}
                <circle cx="24" cy="4" r="1.5" fill="#FF5500" />
                <circle cx="36" cy="7" r="1" fill="#FFA000" />
              </svg>
            </div>
          )}

          {!cms?.navbar?.logoOnly && (
            <div className="flex flex-col -space-y-0.5">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-white group-hover:text-[#FF5500] transition-colors leading-tight">
                {cms?.navbar?.brandLabel || 'Flavoro'}
              </span>
              <span className="font-sans text-[7.5px] sm:text-[9px] uppercase tracking-[0.32em] text-[#C4BCB4] font-semibold pl-0.5 flex items-center gap-1">
                <span className="text-[#FF5500] text-[7px]" style={{ color: cms?.themeColor || '#FF5500' }}>◆</span>
                {cms?.navbar?.brandSubtext || 'RESTAURANT'}
                <span className="text-[#FF5500] text-[7px]" style={{ color: cms?.themeColor || '#FF5500' }}>◆</span>
              </span>
            </div>
          )}
        </a>

        {/* -------------------------------------------------------------------
            CENTER: HORIZONTAL DESKTOP NAVIGATION LINKS (Visible md and up)
        ------------------------------------------------------------------- */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 xl:gap-8">
          {navLinks.map((item) => {
            const isActive = activeSectionId === item.id;

            return (
              <button
                key={item.label}
                onClick={() => handleLinkClick(item)}
                className={`relative font-sans text-xs lg:text-sm tracking-wide transition-colors duration-200 cursor-pointer py-1.5 ${
                  isActive
                    ? 'text-[#FF5500] font-bold'
                    : 'text-white/80 hover:text-[#FF5500] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#FF5500] rounded-full shadow-[0_0_8px_rgba(255,85,0,0.85)]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* -------------------------------------------------------------------
            RIGHT: BOOK A TABLE PILL CTA + SEARCH & CART ICONS
        ------------------------------------------------------------------- */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Quick Track Order Button */}
          <button
            type="button"
            onClick={() => handleLinkClick({ label: 'Track Order', path: '/track-order', id: 'track-order' })}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              currentPath === '/track-order'
                ? 'bg-[#FF5500] text-black border-[#FF5500]'
                : 'bg-white/[0.05] hover:bg-white/[0.12] text-white/85 border-white/10'
            }`}
            title="Track Your Live Order"
          >
            <MapPin className="w-3.5 h-3.5 text-[#FFA000]" />
            <span>Track</span>
          </button>

          {/* Quick Search Button */}
          <button
            onClick={() => {
              sound.playPop();
              setSearchOpen(true);
            }}
            className="text-white/80 hover:text-[#FF5500] transition-colors p-2 focus:outline-none cursor-pointer"
            aria-label="Search Dishes"
          >
            <Search className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Cart Icon with Live Counter */}
          <button
            onClick={() => {
              sound.playPop();
              if (onOpenCart) onOpenCart();
            }}
            className="text-white/80 hover:text-[#FF5500] transition-colors p-2 relative focus:outline-none cursor-pointer group"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5 stroke-[2] group-hover:scale-105 transition-transform" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#FF5500] text-black font-sans text-[10px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(255,85,0,0.8)]">
                {cartCount}
              </span>
            )}
          </button>

          {/* "Book a Table" Orange Pill CTA Button */}
          <button
            onClick={() => {
              sound.playChime();
              if (onOpenBooking) onOpenBooking();
            }}
            style={{
              background: `linear-gradient(to right, ${cms?.buttonBgColor || cms?.themeColor || '#FF5500'}, ${cms?.secondaryColor || '#E64A00'})`,
              color: cms?.buttonTextColor || '#FFFFFF',
            }}
            className="hidden sm:inline-flex items-center gap-2 font-sans font-bold text-xs md:text-sm px-4 sm:px-5 md:px-6 py-2.5 rounded-full shadow-[0_4px_18px_rgba(255,85,0,0.45)] hover:shadow-[0_6px_25px_rgba(255,85,0,0.65)] hover:scale-105 transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 stroke-[2.4]" />
            <span>{cms?.navbar?.bookBtnText || 'Book a Table'}</span>
          </button>

          {/* Mobile Hamburger Drawer Trigger */}
          <button
            onClick={() => {
              sound.playPop();
              setDrawerOpen(true);
            }}
            className="md:hidden p-2 text-white hover:text-[#FF5500] transition-colors focus:outline-none cursor-pointer"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-6 h-6 stroke-[2]" />
          </button>
        </div>
      </header>


      {/* =======================================================================
          SLIDE-OUT FROSTED OBSIDIAN NAVIGATION DRAWER (Mobile / Tablet)
      ======================================================================= */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop Dimmer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
            />

            {/* Slide Drawer Container */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 left-0 bottom-0 w-full sm:w-[360px] bg-[#070504]/98 backdrop-blur-2xl border-r border-white/10 z-[70] p-6 flex flex-col justify-between shadow-[0_0_60px_rgba(0,0,0,0.95)]"
            >
              {/* Top Drawer Header */}
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-2xl font-bold text-white">Flavoro</span>
                    <span className="text-[#FF5500] text-xs font-semibold uppercase tracking-widest">• RESTAURANT</span>
                  </div>

                  <button
                    onClick={() => {
                      sound.playPop();
                      setDrawerOpen(false);
                    }}
                    className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5 stroke-[2]" />
                  </button>
                </div>

                {/* Staggered Navigation Links */}
                <nav className="mt-6 space-y-2">
                  {navLinks.map((item, idx) => (
                    <motion.button
                      key={item.label}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * idx, duration: 0.25 }}
                      onClick={() => handleLinkClick(item)}
                      className="w-full text-left py-2.5 px-3 rounded-xl font-sans text-lg font-semibold text-white/80 hover:text-[#FF5500] hover:bg-white/[0.04] flex items-center justify-between transition-all group cursor-pointer"
                    >
                      <span className={activeSectionId === item.id ? 'text-[#FF5500] font-bold' : ''}>
                        {item.label}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 text-[#FF5500] transition-all" />
                    </motion.button>
                  ))}
                </nav>
              </div>

              {/* Bottom Drawer Actions */}
              <div className="pt-6 border-t border-white/10 space-y-3">
                <button
                  onClick={() => {
                    sound.playChime();
                    setDrawerOpen(false);
                    if (onOpenBooking) onOpenBooking();
                  }}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF5500] to-[#E64A00] hover:from-[#FFA000] hover:to-[#FF5500] text-black font-sans font-bold text-sm flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(255,85,0,0.4)] transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book a Table Reservation</span>
                </button>

                <div className="text-center text-xs text-[#8E867E] font-sans pt-1">
                  Open Daily • 11:30 AM – 11:30 PM
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>


      {/* =======================================================================
          QUICK SEARCH MODAL OVERLAY
      ======================================================================= */}
      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[80]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="fixed top-24 inset-x-4 max-w-xl mx-auto bg-[#120F0D] border border-white/15 rounded-3xl p-6 z-[90] shadow-[0_25px_65px_rgba(0,0,0,0.9)]"
            >
              {/* Search Input Bar */}
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-white/40 absolute left-4" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pizza, pasta, steaks, burgers..."
                  className="w-full bg-[#1A1614] text-white placeholder-white/40 text-sm pl-12 pr-10 py-3.5 rounded-2xl border border-white/10 focus:border-[#FF5500] focus:outline-none"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3.5 text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Results List */}
              <div className="mt-5 space-y-2 max-h-72 overflow-y-auto">
                {searchQuery.trim() === '' ? (
                  <div className="text-center py-6 text-xs text-white/40">
                    Type to search our wood-fired pizzas and culinary creations
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-6 text-xs text-white/50">
                    No matching dishes found for "{searchQuery}"
                  </div>
                ) : (
                  searchResults.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={dish.img}
                          alt={dish.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-serif font-bold text-white group-hover:text-[#FF5500] truncate">
                            {dish.name}
                          </h4>
                          <span className="text-xs text-[#FF5500] font-bold">
                            {dish.priceDisplay}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          sound.playPop();
                          if (onAddToCart) onAddToCart(dish);
                          setSearchOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#FF5500] text-black hover:bg-[#E64A00] transition-colors cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
