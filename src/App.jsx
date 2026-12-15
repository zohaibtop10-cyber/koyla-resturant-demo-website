import React, { useState, useEffect } from 'react';
import FlavoroNavbar from './components/flavoro/FlavoroNavbar';
import FlavoroHero from './components/flavoro/FlavoroHero';
import PostHeroShowcase from './components/flavoro/PostHeroShowcase';
import CrunchDealsSection from './components/flavoro/CrunchDealsSection';
import SpecialMenuShowcase from './components/flavoro/SpecialMenuShowcase';
import SpecialDishesGrid from './components/flavoro/SpecialDishesGrid';
import HomeAboutSection from './components/flavoro/HomeAboutSection';
import MenuPage from './pages/MenuPage';
import AboutPage from './pages/AboutPage';
import ChefsPage from './pages/ChefsPage';
import OffersPage from './pages/OffersPage';
import GalleryPage from './pages/GalleryPage';
import ContactPage from './pages/ContactPage';
import BlogPage from './pages/BlogPage';
import DishDetailPage from './pages/DishDetailPage';
import BundleDetailPage from './pages/BundleDetailPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import { saveOrder, getWebsiteCMS, getOwnerSettings, subscribeRMS } from './services/restaurantStore';
import HomeFaqSection from './components/flavoro/HomeFaqSection';
import FlavoroFooter from './components/flavoro/FlavoroFooter';
import CartDrawer from './components/flavoro/CartDrawer';
import FloatingCartButton from './components/flavoro/FloatingCartButton';
import BookingModal from './components/flavoro/BookingModal';
import CategoryModal from './components/flavoro/CategoryModal';
import StoryModal from './components/flavoro/StoryModal';
import InfoModal from './components/flavoro/InfoModal';
import ToastStack from './components/flavoro/ToastStack';
import LumiereStoryAndTeam from './components/lumiere/LumiereStoryAndTeam';
import BottomMobileNav from './components/BottomMobileNav';
import { sound } from './utils/audio';

export default function App() {
  // Valid application routes for Public Website
  const VALID_PATHS = ['/', '/menu', '/about', '/chefs', '/offers', '/gallery', '/contact', '/blog', '/dish', '/bundle', '/track-order'];

  // Navigation / Route state
  const [currentPath, setCurrentPath] = useState(() => {
    const p = window.location.pathname;
    return VALID_PATHS.includes(p) ? p : '/';
  });

  const [selectedDishId, setSelectedDishId] = useState('pizza-truffle-funghi');
  const [selectedBundleId, setSelectedBundleId] = useState('bundle-family-feast');
  const [trackedOrderId, setTrackedOrderId] = useState('');

  // Live Dynamic Website CMS & Owner Rules State (Updated in real-time from RMS :3001)
  const [cms, setCms] = useState(() => getWebsiteCMS());
  const [ownerSettings, setOwnerSettings] = useState(() => getOwnerSettings());

  useEffect(() => {
    const unsub = subscribeRMS((event, payload) => {
      if (event === 'CMS_UPDATED' && payload) {
        setCms(payload);
      }
      if (event === 'OWNER_SETTINGS_UPDATED' && payload) {
        setOwnerSettings(payload);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (cms?.themeColor) root.style.setProperty('--brand-primary', cms.themeColor);
    if (cms?.secondaryColor) root.style.setProperty('--brand-secondary', cms.secondaryColor);
    if (cms?.backgroundColor) root.style.setProperty('--brand-bg', cms.backgroundColor);
    if (cms?.surfaceColor) root.style.setProperty('--brand-surface', cms.surfaceColor);
    if (cms?.textColor) root.style.setProperty('--brand-text', cms.textColor);
    if (cms?.buttonBgColor) root.style.setProperty('--brand-btn-bg', cms.buttonBgColor);
    if (cms?.brandName) document.title = `${cms.brandName} | Restaurant`;

    const iconHref = cms?.faviconUrl || cms?.navbar?.logoUrl;
    if (iconHref) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = iconHref;
    }
  }, [cms]);

  // Listen to browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      const cleanPath = VALID_PATHS.includes(p) ? p : '/';
      setCurrentPath(cleanPath);
      if (window.location.hash) {
        setTimeout(() => {
          const el = document.querySelector(window.location.hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Programmatic navigation handler
  const navigateTo = (path, hash = '') => {
    sound.playPop();
    const cleanPath = VALID_PATHS.includes(path) ? path : '/';
    window.history.pushState({}, '', cleanPath + (hash || ''));
    setCurrentPath(cleanPath);

    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Cart state
  const [cart, setCart] = useState([]);
  const [promoDiscountActive, setPromoDiscountActive] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modals state
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isStoryOpen, setIsStoryOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState(null);

  // Toasts state
  const [toasts, setToasts] = useState([]);

  // Toast helper
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Cart operations
  const addToCart = (item) => {
    sound.playPop();
    setCart((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, qty: p.qty + 1 } : p
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          priceDisplay: item.priceDisplay || `$${item.price || item.usd || 5}`,
          usd: item.usd || item.price || 5,
          qty: 1,
          img: item.img || item.image || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80',
        },
      ];
    });
    showToast(`Added ${item.name} (${item.priceDisplay || '$' + (item.usd || 5)}) to your order`, 'success');
  };

  const updateQty = (id, delta) => {
    sound.playPop();
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (id) => {
    sound.playPop();
    setCart((prev) => prev.filter((item) => item.id !== id));
    showToast('Item removed from cart', 'info');
  };

  const togglePromo = () => {
    sound.playChime();
    setPromoDiscountActive((prev) => {
      const next = !prev;
      showToast(
        next ? '50% OFF Special Offer applied!' : '50% OFF promo removed.',
        next ? 'success' : 'info'
      );
      return next;
    });
  };

  const orderWithPromo = () => {
    sound.playChime();
    setPromoDiscountActive(true);
    setCart((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: 'promo-platter',
            name: 'Grilled Herb Chicken & Fries Platter',
            priceDisplay: '$12',
            usd: 12,
            qty: 1,
            img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80',
          },
        ];
      }
      return prev;
    });
    setIsCartOpen(true);
    showToast('Special Offer 50% OFF pre-applied to your cart!', 'success');
  };

  const checkoutOrder = (customerDetails = {}) => {
    if (ownerSettings && ownerSettings.acceptOnlineOrders === false) {
      showToast(ownerSettings.maintenanceNotice || 'Online orders are temporarily paused by the restaurant.', 'error');
      return;
    }
    if (cart.length === 0) {
      showToast('Please add at least one dish to checkout!', 'error');
      return;
    }
    sound.playChime();
    const orderRef = Math.floor(1000 + Math.random() * 9000);
    const orderId = `FLV-${orderRef}`;
    const subtotal = cart.reduce((acc, i) => acc + (Number(i.usd) || 18) * i.qty, 0);
    const discount = promoDiscountActive ? subtotal * 0.5 : 0;
    const discountedSub = Math.max(0, subtotal - discount);
    const isDelivery = (customerDetails.type || 'online_delivery') === 'online_delivery';
    const rawDelFee = Number(ownerSettings?.deliveryFee || 0);
    const freeAbove = Number(ownerSettings?.freeDeliveryAbove || 0);
    const deliveryFee = isDelivery && rawDelFee > 0 && (freeAbove <= 0 || subtotal < freeAbove) ? rawDelFee : 0;
    const taxEnabled = Boolean(ownerSettings?.autoApplyGst);
    const taxRate = Number(ownerSettings?.taxRate ?? 16) || 0;
    const taxAmount = taxEnabled ? Math.round(discountedSub * (taxRate / 100) * 100) / 100 : 0;
    const orderTypeStr = customerDetails.type || 'online_delivery';
    const extraCharges = (ownerSettings?.chargeTemplates || [])
      .filter((t) => t.enabledByDefault && (t.appliesTo === 'all' || t.appliesTo === orderTypeStr))
      .map((t) => {
        const val = Number(t.value || 0);
        const amount = t.type === 'pct' ? Math.round(discountedSub * (val / 100) * 100) / 100 : Math.round(val * 100) / 100;
        return { id: t.id, label: t.label, type: t.type, value: val, amount };
      });
    const extraChargesTotal = extraCharges.reduce((s, c) => s + c.amount, 0);
    const total = Math.max(0, Math.round((discountedSub + taxAmount + deliveryFee + extraChargesTotal) * 100) / 100);

    // Synchronize directly with the Restaurant Management System (RMS)
    saveOrder({
      id: orderId,
      customerName: customerDetails.customerName || 'Online Web Guest',
      phone: customerDetails.phone || '+92 300 0000000',
      type: orderTypeStr,
      items: cart.map((i) => ({
        id: i.id,
        name: i.name,
        qty: i.qty,
        price: Number(i.usd || 18),
        customizations: [],
      })),
      subtotal,
      discount,
      taxEnabled,
      taxRate,
      taxAmount,
      deliveryFee,
      extraCharges,
      extraChargesTotal,
      total,
      paymentMethod: customerDetails.paymentMethod || 'Cash on Delivery',
      address: customerDetails.address || 'Express Delivery • Multan',
      notes: customerDetails.notes || (promoDiscountActive ? 'Voucher FLAVORO50 applied (50% OFF)' : 'Standard online order'),
    });

    setCart([]);
    setPromoDiscountActive(false);
    setIsCartOpen(false);
    setTrackedOrderId(orderId);
    navigateTo('/track-order');
    showToast(`Order #${orderId} placed! Live tracking opened.`, 'success');
  };

  // Keyboard navigation for Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setIsBookingOpen(false);
        setSelectedCategory(null);
        setIsStoryOpen(false);
        setInfoModalType(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalCartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div
      className="min-h-screen font-sans antialiased selection:bg-[#FF5500] selection:text-black"
      style={{
        backgroundColor: cms?.backgroundColor || '#070504',
        color: cms?.textColor || '#FFFFFF',
      }}
    >
      
      {/* 1. Ultra-Clean Minimalist 3-Point Top Bar & Frosted Navigation Drawer */}
      <FlavoroNavbar
        onOpenBooking={() => setIsBookingOpen(true)}
        onOpenInfo={(type) => setInfoModalType(type)}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartCount}
        activeSection={currentPath === '/about' ? 'about' : 'home'}
        currentPath={currentPath}
        onNavigate={navigateTo}
        onAddToCart={addToCart}
        cms={cms}
      />

      {/* ROUTE VIEW DISPATCHER */}
      {currentPath === '/menu' ? (
        <MenuPage
          onAddToCart={addToCart}
          onNavigateHome={() => navigateTo('/')}
          onOpenBooking={() => setIsBookingOpen(true)}
          cart={cart}
          cms={cms}
        />
      ) : currentPath === '/about' ? (
        <AboutPage
          onOpenBooking={() => setIsBookingOpen(true)}
          onNavigateHome={() => navigateTo('/')}
          onNavigateChefs={() => navigateTo('/chefs')}
          cms={cms}
        />
      ) : currentPath === '/chefs' ? (
        <ChefsPage
          onOpenBooking={() => setIsBookingOpen(true)}
          onNavigateHome={() => navigateTo('/')}
          onAddToCart={addToCart}
          cms={cms}
        />
      ) : currentPath === '/offers' ? (
        <OffersPage
          onAddToCart={addToCart}
          onNavigateHome={() => navigateTo('/')}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenBooking={() => setIsBookingOpen(true)}
          promoDiscountActive={promoDiscountActive}
          onTogglePromo={togglePromo}
          onSelectBundle={(id) => {
            setSelectedBundleId(id);
            navigateTo('/bundle');
          }}
          cms={cms}
        />
      ) : currentPath === '/gallery' ? (
        <GalleryPage
          onNavigateHome={() => navigateTo('/')}
          onOpenBooking={() => setIsBookingOpen(true)}
          cms={cms}
        />
      ) : currentPath === '/contact' ? (
        <ContactPage
          onNavigateHome={() => navigateTo('/')}
          onOpenBooking={() => setIsBookingOpen(true)}
          cms={cms}
        />
      ) : currentPath === '/blog' ? (
        <BlogPage
          onNavigateHome={() => navigateTo('/')}
          onOpenBooking={() => setIsBookingOpen(true)}
          cms={cms}
        />
      ) : currentPath === '/dish' ? (
        <DishDetailPage
          dishId={selectedDishId}
          onAddToCart={addToCart}
          onNavigateHome={() => navigateTo('/')}
          onNavigateMenu={() => navigateTo('/menu')}
          onOpenBooking={() => setIsBookingOpen(true)}
          onSelectDish={(id) => {
            setSelectedDishId(id);
            navigateTo('/dish');
          }}
          cms={cms}
        />
      ) : currentPath === '/bundle' ? (
        <BundleDetailPage
          bundleId={selectedBundleId}
          onAddToCart={addToCart}
          onNavigateHome={() => navigateTo('/')}
          onNavigateOffers={() => navigateTo('/offers')}
          onOpenBooking={() => setIsBookingOpen(true)}
          cms={cms}
        />
      ) : currentPath === '/track-order' ? (
        <OrderTrackingPage
          initialOrderId={trackedOrderId}
          onNavigateHome={() => navigateTo('/')}
          onNavigateMenu={() => navigateTo('/menu')}
        />
      ) : (
        /* LANDING PAGE ROUTE (/) */
        <>
          {/* 2. High-Craft Interactive Flavoro Hero Section */}
          <FlavoroHero
            onOpenBooking={() => setIsBookingOpen(true)}
            onOpenStory={() => setIsStoryOpen(true)}
            onAddToCart={addToCart}
            cms={cms}
          />

          {/* 3. Three-Tier Post-Hero Showcase: Category Carousel, Trust Strip & Pop-Out Promo Banner */}
          <PostHeroShowcase
            onSelectCategory={(category) => setSelectedCategory(category)}
            onOrderWithPromo={orderWithPromo}
            cms={cms}
          />

          {/* 4. Signature Bento Deals & Feasts Section (Nike-Style Bento Grid) */}
          <div id="offers">
            <CrunchDealsSection
              onAddToCart={addToCart}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenReserve={() => setIsBookingOpen(true)}
              onNavigateOffers={() => navigateTo('/offers')}
              onSelectBundle={(id) => {
                setSelectedBundleId(id);
                navigateTo('/bundle');
              }}
              cms={cms}
            />
          </div>

          {/* 5. Our Special Dishes: Premium Unified Restaurant Menu Section (Anchored at #menu) */}
          <SpecialDishesGrid
            onAddToCart={addToCart}
            cart={cart}
            onNavigateMenu={() => navigateTo('/menu')}
            onSelectDish={(id) => {
              setSelectedDishId(id);
              navigateTo('/dish');
            }}
            cms={cms}
          />

          {/* 6. Our Special Menu: Exact 1:1 3D Showcase Carousel */}
          <SpecialMenuShowcase
            onAddToCart={addToCart}
            onOpenStory={() => setIsStoryOpen(true)}
            onOpenBooking={() => setIsBookingOpen(true)}
            onNavigateMenu={() => navigateTo('/menu')}
            cms={cms}
          />

          {/* 7. Home About Us Section: Sleek 2-Column Editorial Preview & Founders */}
          <HomeAboutSection
            onNavigateAbout={() => navigateTo('/about', '')}
            onOpenBooking={() => setIsBookingOpen(true)}
            cms={cms}
          />

          {/* 8. Brand Heritage, Atmosphere & Guest Reviews */}
          <div className="border-t border-white/[0.06]">
            <LumiereStoryAndTeam
              onOpenReserve={() => setIsBookingOpen(true)}
              onNavigateGallery={() => navigateTo('/gallery')}
              onSelectDish={(dish) => addToCart({
                id: dish.id || dish.name,
                name: dish.name,
                priceDisplay: `$${dish.price}`,
                usd: dish.price,
                img: dish.image,
              })}
              cms={cms}
            />
          </div>

          {/* 9. Interactive Frequently Asked Questions (FAQ) Section */}
          <HomeFaqSection
            onOpenBooking={() => setIsBookingOpen(true)}
            onNavigateContact={() => navigateTo('/contact')}
            cms={cms}
          />
        </>
      )}

      {/* 9. Shared Flavoro Footer */}
      <FlavoroFooter
        onOpenInfo={(type) => setInfoModalType(type)}
        onNavigate={navigateTo}
        onOpenBooking={() => setIsBookingOpen(true)}
        cms={cms}
      />

      {/* Floating Bottom Cart Action */}
      <FloatingCartButton
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        promoDiscountActive={promoDiscountActive}
        onTogglePromo={togglePromo}
        onCheckout={checkoutOrder}
        onOpenTrackOrder={() => navigateTo('/track-order')}
        ownerSettings={ownerSettings}
      />

      {/* Book a Table Reservation Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onBookingSuccess={(booking) => {
          sound.playChime();
          showToast(`Reservation ${booking.idCode} confirmed for ${booking.time}!`, 'success');
        }}
      />

      {/* Category Quick Menu Modal */}
      <CategoryModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
        onAddToCart={addToCart}
      />

      {/* Ember Heritage Story Modal */}
      <StoryModal
        isOpen={isStoryOpen}
        onClose={() => setIsStoryOpen(false)}
      />

      {/* Info Modal for Gallery, Chefs, Blog, Privacy, Terms */}
      <InfoModal
        type={infoModalType}
        isOpen={!!infoModalType}
        onClose={() => setInfoModalType(null)}
      />

      {/* Toast Notification Stack */}
      <ToastStack toasts={toasts} />

      {/* Floating Bottom Mobile Navigation Dock (from reference image) */}
      <BottomMobileNav
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenReserve={() => setIsBookingOpen(true)}
      />
    </div>
  );
}
