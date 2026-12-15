import React, { useState, useRef, useEffect } from 'react';
import {
  Palette,
  Globe,
  Home,
  UtensilsCrossed,
  Gift,
  Info,
  Award,
  Camera,
  FileText,
  Phone,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  Undo2,
  Layers,
  ExternalLink,
  Edit3,
  X,
  Eye,
  EyeOff,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
} from 'lucide-react';
import { MENU_ITEMS } from '../flavoro/FullMenuCatalog';
import {
  INITIAL_CMS,
  toggleDishStock,
  resetWebsiteCMS,
  undoWebsiteCMS,
  getCmsUndoCount,
} from '../../services/restaurantStore';
import MediaDropzone from './MediaDropzone';
import { sound } from '../../utils/audio';

const CMS_PAGES = [
  { id: 'theme', label: 'Logo, Theme & Colors', icon: Palette, previewPath: '/' },
  { id: 'nav_footer', label: 'Navbar & Footer', icon: Globe, previewPath: '/' },
  { id: 'home', label: 'Home Page (11 Sections)', icon: Home, previewPath: '/' },
  { id: 'menu_page', label: 'Menu & Dishes CRUD', icon: UtensilsCrossed, previewPath: '/menu' },
  { id: 'offers_page', label: 'Offers & Bundles CRUD', icon: Gift, previewPath: '/offers' },
  { id: 'about_page', label: 'About & Founders CRUD', icon: Info, previewPath: '/about' },
  { id: 'chefs_page', label: 'Chefs Team CRUD', icon: Award, previewPath: '/chefs' },
  { id: 'gallery_page', label: 'Gallery (Photos)', icon: Camera, previewPath: '/gallery' },
  { id: 'blog_page', label: 'Blog & Stories CRUD', icon: FileText, previewPath: '/blog' },
  { id: 'contact_page', label: 'Contact & Detail Pages', icon: Phone, previewPath: '/contact' },
  { id: 'rms_portal', label: 'Admin RMS & Rider CMS', icon: Layers, previewPath: '/' },
];

const HOME_SECTIONS = [
  { id: 'hero', label: '1. Hero Banner' },
  { id: 'postHero', label: '2. Categories & Promo Banner' },
  { id: 'deals', label: '3. Signature Deals' },
  { id: 'specialDishes', label: '4. Special Dishes Grid' },
  { id: 'specialMenu', label: '5. Special 3D Menu' },
  { id: 'homeAbout', label: '6. Home About' },
  { id: 'brandStory', label: '7. Brand Story' },
  { id: 'gallerySection', label: '8. Gallery Section' },
  { id: 'reservationBanner', label: '9. Booking Banner' },
  { id: 'reviewsSection', label: '10. Guest Reviews' },
  { id: 'faqSection', label: '11. FAQs Section' },
];

const PREVIEW_ROUTES = [
  { path: '/', label: 'Home' },
  { path: '/menu', label: 'Menu' },
  { path: '/offers', label: 'Offers' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/about', label: 'About' },
  { path: '/chefs', label: 'Chefs' },
  { path: '/blog', label: 'Blog' },
  { path: '/contact', label: 'Contact' },
  { path: '/track-order', label: 'Track Order' },
];

function ensureCmsShape(c) {
  if (!c.navbar) c.navbar = {};
  if (!Array.isArray(c.navbar.links)) c.navbar.links = [...(INITIAL_CMS.navbar?.links || [])];
  if (!c.footer) c.footer = {};
  if (!c.homeSections) c.homeSections = {};
  if (!c.homeSections.hero) c.homeSections.hero = {};
  if (!Array.isArray(c.homeSections.hero.slides)) c.homeSections.hero.slides = [];
  if (!c.homeSections.postHero) c.homeSections.postHero = {};
  if (!c.homeSections.deals) c.homeSections.deals = {};
  if (!Array.isArray(c.homeSections.deals.bestsellers)) {
    c.homeSections.deals.bestsellers = [...(INITIAL_CMS.homeSections.deals.bestsellers || [])];
  }
  if (!c.homeSections.specialDishes) c.homeSections.specialDishes = {};
  if (!c.homeSections.specialMenu) c.homeSections.specialMenu = {};
  if (!c.homeSections.homeAbout) c.homeSections.homeAbout = {};
  if (!Array.isArray(c.homeSections.homeAbout.pillars)) {
    c.homeSections.homeAbout.pillars = [...(INITIAL_CMS.homeSections.homeAbout.pillars || [])];
  }
  if (!c.homeSections.brandStory) c.homeSections.brandStory = {};
  if (!c.homeSections.gallerySection) c.homeSections.gallerySection = {};
  if (!Array.isArray(c.homeSections.gallerySection.mediaItems)) c.homeSections.gallerySection.mediaItems = [];
  if (!c.homeSections.reservationBanner) c.homeSections.reservationBanner = {};
  if (!c.homeSections.reviewsSection) c.homeSections.reviewsSection = {};
  if (!Array.isArray(c.homeSections.reviewsSection.reviews)) {
    c.homeSections.reviewsSection.reviews = [...(INITIAL_CMS.homeSections.reviewsSection.reviews || [])];
  }
  if (!c.homeSections.faqSection) c.homeSections.faqSection = {};
  if (!Array.isArray(c.homeSections.faqSection.faqs)) c.homeSections.faqSection.faqs = [];

  if (!c.pages) c.pages = {};
  if (!c.pages.menuPage) c.pages.menuPage = {};
  if (!Array.isArray(c.pages.menuPage.customDishes)) c.pages.menuPage.customDishes = [];
  if (!Array.isArray(c.pages.menuPage.hiddenDishIds)) c.pages.menuPage.hiddenDishIds = [];
  if (!c.pages.menuPage.dishOverrides) c.pages.menuPage.dishOverrides = {};

  if (!c.pages.offersPage) c.pages.offersPage = {};
  if (!Array.isArray(c.pages.offersPage.bundles)) c.pages.offersPage.bundles = [];

  if (!c.pages.aboutPage) c.pages.aboutPage = {};
  if (!Array.isArray(c.pages.aboutPage.founders)) c.pages.aboutPage.founders = [];

  if (!c.pages.chefsPage) c.pages.chefsPage = {};
  if (!Array.isArray(c.pages.chefsPage.team)) c.pages.chefsPage.team = [];

  if (!c.pages.galleryPage) c.pages.galleryPage = {};
  if (!c.pages.blogPage) c.pages.blogPage = {};
  if (!Array.isArray(c.pages.blogPage.articles)) c.pages.blogPage.articles = [];
  if (!c.pages.contactPage) c.pages.contactPage = {};
  if (!c.pages.detailPages) c.pages.detailPages = {};
  if (!c.rmsPortal) c.rmsPortal = { ...(INITIAL_CMS.rmsPortal || {}) };
  if (!c.rmsPortal.tabLabels) c.rmsPortal.tabLabels = { ...(INITIAL_CMS.rmsPortal?.tabLabels || {}) };
  return c;
}

function Field({ label, value, onChange, multiline = false, placeholder = '' }) {
  return (
    <div>
      <label className="text-[11px] font-bold text-white/70 block mb-1.5">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-black/50 border border-white/15 rounded-xl p-3 text-xs text-white outline-none focus:border-[#FF5500]"
        />
      )}
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-3">
      <div>
        <span className="text-xs font-bold text-white block">{label}</span>
        <span className="text-[10px] font-mono text-white/50">{value || '#FF5500'}</span>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || '#FF5500'}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-9 rounded-lg border border-white/20 bg-transparent cursor-pointer"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-24 bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-[11px] font-mono text-white outline-none focus:border-[#FF5500]"
        />
      </div>
    </div>
  );
}

export default function WebsiteCmsEditor({
  websiteCMS,
  setWebsiteCMSState,
  onSaveCMS,
  isCmsSaved,
  inventory,
  setInventory,
}) {
  const [selectedPage, setSelectedPage] = useState('theme');
  const [selectedHomeSection, setSelectedHomeSection] = useState('hero');
  const [undoCount, setUndoCount] = useState(() => getCmsUndoCount());

  // Built-in Live Website Preview State
  const [showPreview, setShowPreview] = useState(true);
  const [previewPath, setPreviewPath] = useState('/');
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [previewNonce, setPreviewNonce] = useState(0);

  // CRUD Local Form States
  const [newDish, setNewDish] = useState({ name: '', category: 'grills', price: '22', description: '', img: '' });
  const [editingDish, setEditingDish] = useState(null);
  const [newNavLink, setNewNavLink] = useState({ label: '', path: '/menu' });
  const [newMedia, setNewMedia] = useState({ title: '', category: 'Dining Hall', url: '' });
  const [newFaq, setNewFaq] = useState({ q: '', a: '' });
  const [newArticle, setNewArticle] = useState({ title: '', category: 'Culinary', author: 'Chef Matteo', img: '', excerpt: '' });
  const [newBundle, setNewBundle] = useState({ name: '', discountPrice: '$39', originalPrice: '$55', serves: 'Serves 3-4', savings: 'Save $16', badge: '🔥 Special Combo', img: '' });
  const [newBestseller, setNewBestseller] = useState({ name: '', price: '11.99', badge: 'BESTSELLER', desc: '', image: '' });
  const [newReview, setNewReview] = useState({ name: '', role: 'Valued Guest', rating: 5, dishOrdered: '', review: '', avatar: '' });

  const saveTimerRef = useRef(null);
  const latestCmsRef = useRef(websiteCMS);
  latestCmsRef.current = websiteCMS;

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const publicOrigin =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:3000'
      : 'https://publicwebsite.com';

  // Safe updater: guarantees shape AND persists cleanly (immediate on Add/Delete/Image/Preset, debounced on typing)
  const updatePath = (updater, immediateSave = false) => {
    const base = structuredClone(latestCmsRef.current || INITIAL_CMS);
    ensureCmsShape(base);
    updater(base);
    latestCmsRef.current = base;
    setWebsiteCMSState(base);

    if (immediateSave) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      onSaveCMS(base);
      setUndoCount(getCmsUndoCount());
    } else {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        onSaveCMS(latestCmsRef.current);
        setUndoCount(getCmsUndoCount());
      }, 350);
    }
  };

  const handlePublish = () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    onSaveCMS(latestCmsRef.current);
    setUndoCount(getCmsUndoCount());
    setPreviewNonce((n) => n + 1);
  };

  const handleUndo = () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    sound.playPop();
    const restored = undoWebsiteCMS();
    latestCmsRef.current = restored;
    setWebsiteCMSState(restored);
    setUndoCount(getCmsUndoCount());
    setPreviewNonce((n) => n + 1);
  };

  const handleReset = () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    sound.playPop();
    const fresh = resetWebsiteCMS();
    latestCmsRef.current = fresh;
    setWebsiteCMSState(fresh);
    setUndoCount(getCmsUndoCount());
    setPreviewNonce((n) => n + 1);
  };

  const handleSelectPage = (pg) => {
    sound.playPop();
    setSelectedPage(pg.id);
    if (pg.previewPath) {
      setPreviewPath(pg.previewPath);
    }
  };

  const hs = websiteCMS.homeSections || {};
  const pgs = websiteCMS.pages || {};
  const nav = websiteCMS.navbar || {};
  const foot = websiteCMS.footer || {};

  // Merged menu catalog (custom + built-in with overrides & hidden filters)
  const dishOverrides = pgs.menuPage?.dishOverrides || {};
  const hiddenIds = pgs.menuPage?.hiddenDishIds || [];
  const mergedDishes = [
    ...(pgs.menuPage?.customDishes || []).map((d) => ({ ...d, isCustom: true })),
    ...MENU_ITEMS.filter((d) => !hiddenIds.includes(d.id)).map((d) => ({
      ...d,
      ...(dishOverrides[d.id] || {}),
      isCustom: false,
    })),
  ];

  const galleryPhotos = (hs.gallerySection?.mediaItems || []).filter((m) => m.type !== 'video');

  return (
    <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* CMS Top Header */}
      <div className="bg-[#120F0D] border border-white/[0.08] rounded-3xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <Layers className="w-5 h-5 text-[#FF5500]" />
            <h2 className="font-serif font-bold text-xl text-white">Complete Website CMS + Live Preview</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-bold">
              Auto-Syncs Live
            </span>
          </div>
          <p className="text-xs text-white/50 mt-0.5">
            Every Add, Edit, Delete, Logo Upload & Color change saves and syncs live to{' '}
            <span className="text-[#FFA000] font-mono">{publicOrigin}</span> — preview updates right alongside your editor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isCmsSaved && (
            <span className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Saved Live!
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              sound.playPop();
              setShowPreview((v) => !v);
            }}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
              showPreview
                ? 'bg-[#FF5500]/20 border-[#FF5500]/50 text-[#FFA000]'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-white'
            }`}
          >
            {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPreview ? 'Hide Preview' : 'Show Live Preview'}</span>
          </button>
          <button
            type="button"
            disabled={undoCount === 0}
            onClick={handleUndo}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-[#FFA000]/20 disabled:opacity-35 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            title="Undo Last Saved Change"
          >
            <Undo2 className="w-3.5 h-3.5 text-[#FFA000]" />
            <span>Undo ({undoCount})</span>
          </button>
          <a
            href={`${publicOrigin}${previewPath}`}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FFA000]" />
            <span>Open Full Tab</span>
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-xs font-bold text-white/70 hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FFA000] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#FF5500]/30 hover:brightness-110 cursor-pointer"
          >
            Publish & Refresh Preview ➔
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Sidebar + Editor + (Optional) Built-In Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: All Pages Selector */}
        <div className="lg:col-span-2 bg-[#120F0D] border border-white/[0.08] rounded-3xl p-3.5 space-y-1.5 h-fit">
          <span className="text-[10px] uppercase tracking-wider font-bold text-white/40 px-2 block mb-2">
            1. Select Page
          </span>
          {CMS_PAGES.map((pg) => {
            const Icon = pg.icon;
            const active = selectedPage === pg.id;
            return (
              <button
                key={pg.id}
                type="button"
                onClick={() => handleSelectPage(pg)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-white shadow-md'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{pg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Middle: Active Page & Section Editor */}
        <div
          className={`${
            showPreview ? 'lg:col-span-5' : 'lg:col-span-10'
          } bg-[#120F0D] border border-white/[0.08] rounded-3xl p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto`}
        >
          {/* ================================================================= */}
          {/* PAGE 1: GLOBAL LOGO, THEME & COLORS */}
          {/* ================================================================= */}
          {selectedPage === 'theme' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif font-bold text-2xl text-white">Website Logo, Brand & Global Colors</h3>
                <p className="text-xs text-white/50">Upload your restaurant logo, footer logo, browser icon, and edit every website color.</p>
              </div>

              <div className="bg-black/45 border border-[#FF5500]/35 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-[#FFA000]">Website Logo & Browser Tab Icon Upload</h4>
                    <p className="text-[11px] text-white/50">Drag & drop or click to upload PNG / SVG / WebP / JPG logos.</p>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(nav.logoOnly)}
                      onChange={(e) =>
                        updatePath((c) => {
                          c.navbar.logoOnly = e.target.checked;
                        }, true)
                      }
                      className="accent-[#FF5500] w-3.5 h-3.5"
                    />
                    <span>Show Logo Image Only (Hide Text)</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <MediaDropzone
                    label="Header Website Logo (Navbar)"
                    value={nav.logoUrl}
                    accept="image/*"
                    onChange={(v) => updatePath((c) => { c.navbar.logoUrl = v; }, true)}
                  />
                  <MediaDropzone
                    label="Footer Website Logo (Optional)"
                    value={foot.logoUrl}
                    accept="image/*"
                    onChange={(v) => updatePath((c) => { c.footer.logoUrl = v; }, true)}
                  />
                  <MediaDropzone
                    label="Browser Tab Favicon (Site Icon)"
                    value={websiteCMS.faviconUrl}
                    accept="image/*"
                    onChange={(v) => updatePath((c) => { c.faviconUrl = v; }, true)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Restaurant Name" value={websiteCMS.brandName} onChange={(v) => updatePath((c) => { c.brandName = v; })} />
                <Field label="Brand Tagline" value={websiteCMS.tagline} onChange={(v) => updatePath((c) => { c.tagline = v; })} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorField label="Primary Brand Color" value={websiteCMS.themeColor} onChange={(v) => updatePath((c) => { c.themeColor = v; })} />
                <ColorField label="Secondary Glow Color" value={websiteCMS.secondaryColor} onChange={(v) => updatePath((c) => { c.secondaryColor = v; })} />
                <ColorField label="Website Background Color" value={websiteCMS.backgroundColor} onChange={(v) => updatePath((c) => { c.backgroundColor = v; })} />
                <ColorField label="Card Surface Color" value={websiteCMS.surfaceColor} onChange={(v) => updatePath((c) => { c.surfaceColor = v; })} />
                <ColorField label="Primary Text Color" value={websiteCMS.textColor} onChange={(v) => updatePath((c) => { c.textColor = v; })} />
                <ColorField label="Button Background Color" value={websiteCMS.buttonBgColor} onChange={(v) => updatePath((c) => { c.buttonBgColor = v; })} />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  { name: 'Vibrant Orange', primary: '#FF5500', secondary: '#FFA000' },
                  { name: 'Royal Gold', primary: '#D97706', secondary: '#FBBF24' },
                  { name: 'Crimson Flame', primary: '#DC2626', secondary: '#F97316' },
                  { name: 'Emerald Dining', primary: '#10B981', secondary: '#34D399' },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      updatePath((c) => {
                        c.themeColor = preset.primary;
                        c.secondaryColor = preset.secondary;
                        c.buttonBgColor = preset.primary;
                      }, true)
                    }
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/10 hover:border-white/40 text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                  >
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: preset.primary }} />
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 2: NAVBAR & FOOTER (FULL ADD/EDIT/DELETE LINKS + LOGO UPLOAD) */}
          {/* ================================================================= */}
          {selectedPage === 'nav_footer' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-xl text-white border-b border-white/10 pb-2">Top Navigation Bar (Navbar)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Logo Brand Title" value={nav.brandLabel} onChange={(v) => updatePath((c) => { c.navbar.brandLabel = v; })} />
                  <Field label="Logo Subtitle" value={nav.brandSubtext} onChange={(v) => updatePath((c) => { c.navbar.brandSubtext = v; })} />
                  <Field label="Book Table Button Label" value={nav.bookBtnText} onChange={(v) => updatePath((c) => { c.navbar.bookBtnText = v; })} />
                  <Field label="Search Placeholder Text" value={nav.searchPlaceholder} onChange={(v) => updatePath((c) => { c.navbar.searchPlaceholder = v; })} />
                </div>
                <MediaDropzone label="Custom Brand Logo (Drag & Drop Photo)" value={nav.logoUrl} accept="image/*" onChange={(v) => updatePath((c) => { c.navbar.logoUrl = v; }, true)} />

                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-white/70 block">Navbar Links (Edit Label/URL or Delete):</span>
                  <div className="space-y-2">
                    {(nav.links || []).map((lnk, idx) => (
                      <div key={lnk.id || idx} className="bg-black/40 p-2.5 rounded-xl border border-white/10 flex items-center gap-2">
                        <input
                          type="text"
                          value={lnk.label}
                          onChange={(e) => updatePath((c) => { c.navbar.links[idx].label = e.target.value; })}
                          placeholder="Label"
                          className="flex-1 bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={lnk.path}
                          onChange={(e) => updatePath((c) => { c.navbar.links[idx].path = e.target.value; })}
                          placeholder="/path"
                          className="w-24 bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-xs font-mono text-[#FFA000]"
                        />
                        <button
                          type="button"
                          onClick={() => updatePath((c) => { c.navbar.links.splice(idx, 1); }, true)}
                          className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                          title="Delete Link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="New Link Label (e.g. Track Order)"
                      value={newNavLink.label}
                      onChange={(e) => setNewNavLink({ ...newNavLink, label: e.target.value })}
                      className="flex-1 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="/menu"
                      value={newNavLink.path}
                      onChange={(e) => setNewNavLink({ ...newNavLink, path: e.target.value })}
                      className="w-28 bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newNavLink.label.trim()) return;
                        sound.playPop();
                        updatePath((c) => {
                          c.navbar.links.push({
                            id: `nav-${Date.now().toString().slice(-4)}`,
                            label: newNavLink.label.trim(),
                            path: newNavLink.path || '/',
                          });
                        }, true);
                        setNewNavLink({ label: '', path: '/menu' });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                    >
                      + Add Link
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="font-serif font-bold text-xl text-white border-b border-white/10 pb-2">Website Footer & Map</h3>
                <Field label="Footer Brand Description" multiline value={foot.description} onChange={(v) => updatePath((c) => { c.footer.description = v; })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Newsletter Title" value={foot.newsletterTitle} onChange={(v) => updatePath((c) => { c.footer.newsletterTitle = v; })} />
                  <Field label="Newsletter Button Text" value={foot.newsletterBtnText} onChange={(v) => updatePath((c) => { c.footer.newsletterBtnText = v; })} />
                  <Field label="Lunch Hours" value={foot.lunchHours} onChange={(v) => updatePath((c) => { c.footer.lunchHours = v; })} />
                  <Field label="Dinner Hours" value={foot.dinnerHours} onChange={(v) => updatePath((c) => { c.footer.dinnerHours = v; })} />
                  <Field label="Copyright Text" value={foot.copyrightText} onChange={(v) => updatePath((c) => { c.footer.copyrightText = v; })} />
                  <Field label="Map Badge Title" value={foot.mapBadgeTitle} onChange={(v) => updatePath((c) => { c.footer.mapBadgeTitle = v; })} />
                </div>
                <Field label="Google Maps Embed URL" value={foot.mapEmbedUrl} onChange={(v) => updatePath((c) => { c.footer.mapEmbedUrl = v; })} />
                <Field label="Directions Button Text" value={foot.directionsBtnText} onChange={(v) => updatePath((c) => { c.footer.directionsBtnText = v; })} />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 3: HOME PAGE (ALL 11 SECTIONS FULLY WIRED) */}
          {/* ================================================================= */}
          {selectedPage === 'home' && (
            <div className="space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#FFA000] block mb-2">
                  2. Select Home Page Section to Edit
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HOME_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setSelectedHomeSection(sec.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        selectedHomeSection === sec.id
                          ? 'bg-[#FF5500] text-white shadow'
                          : 'bg-black/40 text-white/60 hover:text-white border border-white/10'
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. HERO */}
              {selectedHomeSection === 'hero' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 1: Main Hero Banner</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Top Script Badge Text" value={hs.hero?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.hero.badgeText = v; c.heroBadge = v; })} />
                    <Field label="Main Headline Line 1" value={hs.hero?.headlineLine1} onChange={(v) => updatePath((c) => { c.homeSections.hero.headlineLine1 = v; c.heroTitle = v; })} />
                    <Field label="Main Headline Line 2 (Accent)" value={hs.hero?.headlineLine2} onChange={(v) => updatePath((c) => { c.homeSections.hero.headlineLine2 = v; })} />
                    <Field label="Primary Button Text" value={hs.hero?.primaryBtnText} onChange={(v) => updatePath((c) => { c.homeSections.hero.primaryBtnText = v; })} />
                    <Field label="Secondary Button Text" value={hs.hero?.secondaryBtnText} onChange={(v) => updatePath((c) => { c.homeSections.hero.secondaryBtnText = v; })} />
                  </div>
                  <Field label="Hero Subtitle / Quote" multiline value={hs.hero?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.hero.subtitle = v; c.heroSubtitle = v; })} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ColorField label="Hero Background Color" value={hs.hero?.bgColor} onChange={(v) => updatePath((c) => { c.homeSections.hero.bgColor = v; })} />
                    <ColorField label="Hero Accent Color" value={hs.hero?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.hero.accentColor = v; })} />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white/70">Hero Background Slides ({(hs.hero?.slides || []).length}):</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playChime();
                          updatePath((c) => {
                            c.homeSections.hero.slides.push({
                              title: 'New Signature Platter',
                              img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=85',
                            });
                          }, true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add Slide
                      </button>
                    </div>
                    {(hs.hero?.slides || []).map((sl, idx) => (
                      <div key={idx} className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#FFA000]">Slide #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              updatePath((c) => { c.homeSections.hero.slides.splice(idx, 1); }, true);
                            }}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <Field label="Slide Title" value={sl.title} onChange={(v) => updatePath((c) => { c.homeSections.hero.slides[idx].title = v; })} />
                        <MediaDropzone label={`Slide ${idx + 1} Image`} accept="image/*" value={sl.img} onChange={(v) => updatePath((c) => { c.homeSections.hero.slides[idx].img = v; }, true)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. POST-HERO PROMO */}
              {selectedHomeSection === 'postHero' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 2: Categories & Special Offer Banner</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Categories Heading" value={hs.postHero?.categoriesHeading} onChange={(v) => updatePath((c) => { c.homeSections.postHero.categoriesHeading = v; })} />
                    <Field label="Promo Badge Text" value={hs.postHero?.promoBadge} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoBadge = v; })} />
                    <Field label="Promo Discount Highlight" value={hs.postHero?.promoHighlight} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoHighlight = v; c.offerDiscount = v; })} />
                    <Field label="Promo Button Text" value={hs.postHero?.promoBtnText} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoBtnText = v; })} />
                  </div>
                  <Field label="Promo Caption Text" value={hs.postHero?.promoCaption} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoCaption = v; c.offerSubtext = v; })} />
                  <ColorField label="Promo Banner Accent Color" value={hs.postHero?.promoBgColor} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoBgColor = v; })} />
                  <MediaDropzone label="Promo Banner Platter Image" accept="image/*" value={hs.postHero?.promoImg} onChange={(v) => updatePath((c) => { c.homeSections.postHero.promoImg = v; }, true)} />
                </div>
              )}

              {/* 3. DEALS & BESTSELLERS CRUD */}
              {selectedHomeSection === 'deals' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 3: Signature Deals & Popular Bestsellers</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Section Badge Text" value={hs.deals?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.deals.badgeText = v; })} />
                    <Field label="Bestsellers Row Heading" value={hs.deals?.bestsellersHeading} onChange={(v) => updatePath((c) => { c.homeSections.deals.bestsellersHeading = v; })} />
                    <Field label="Family Bundles Heading" value={hs.deals?.familyHeading} onChange={(v) => updatePath((c) => { c.homeSections.deals.familyHeading = v; })} />
                    <Field label="View All Offers Button Text" value={hs.deals?.viewAllBtnText} onChange={(v) => updatePath((c) => { c.homeSections.deals.viewAllBtnText = v; })} />
                  </div>
                  <ColorField label="Deals Section Accent Color" value={hs.deals?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.deals.accentColor = v; })} />

                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <span className="text-xs font-bold text-[#FFA000] block">Popular Bestseller Cards (Add / Edit / Delete):</span>
                    {(hs.deals?.bestsellers || []).map((bs, idx) => (
                      <div key={bs.id || idx} className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">Bestseller #{idx + 1}: {bs.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              updatePath((c) => { c.homeSections.deals.bestsellers.splice(idx, 1); }, true);
                            }}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <Field label="Name" value={bs.name} onChange={(v) => updatePath((c) => { c.homeSections.deals.bestsellers[idx].name = v; })} />
                          <Field label="Badge" value={bs.badge} onChange={(v) => updatePath((c) => { c.homeSections.deals.bestsellers[idx].badge = v; })} />
                          <Field label="Price ($)" value={String(bs.price)} onChange={(v) => updatePath((c) => { c.homeSections.deals.bestsellers[idx].price = Number(v) || 0; })} />
                        </div>
                        <MediaDropzone label="Card Image" accept="image/*" compact value={bs.image} onChange={(v) => updatePath((c) => { c.homeSections.deals.bestsellers[idx].image = v; }, true)} />
                      </div>
                    ))}
                    <div className="p-3 bg-white/[0.02] rounded-2xl border border-dashed border-white/15 space-y-2.5">
                      <span className="text-xs font-bold text-white block">+ Add New Bestseller Card</span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input type="text" placeholder="Item Name" value={newBestseller.name} onChange={(e) => setNewBestseller({ ...newBestseller, name: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                        <input type="number" step="0.5" placeholder="Price ($)" value={newBestseller.price} onChange={(e) => setNewBestseller({ ...newBestseller, price: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                        <input type="text" placeholder="Badge (BESTSELLER)" value={newBestseller.badge} onChange={(e) => setNewBestseller({ ...newBestseller, badge: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                      </div>
                      <MediaDropzone label="Bestseller Image" accept="image/*" compact value={newBestseller.image} onChange={(v) => setNewBestseller({ ...newBestseller, image: v })} />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newBestseller.name.trim()) return;
                          sound.playChime();
                          updatePath((c) => {
                            c.homeSections.deals.bestsellers.push({
                              id: `bs-${Date.now().toString().slice(-4)}`,
                              name: newBestseller.name.trim(),
                              price: Number(newBestseller.price) || 12,
                              badge: newBestseller.badge || 'BESTSELLER',
                              desc: newBestseller.desc || 'Customer favorite signature crunch.',
                              image: newBestseller.image || '/images/crunch/bestseller_burger.jpg',
                            });
                          }, true);
                          setNewBestseller({ name: '', price: '11.99', badge: 'BESTSELLER', desc: '', image: '' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add Bestseller Card
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. SPECIAL DISHES GRID */}
              {selectedHomeSection === 'specialDishes' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 4: Our Special Dishes Grid</h4>
                  <p className="text-xs text-white/50">To add, edit, or delete dishes shown in this grid, use &ldquo;Menu & Dishes CRUD&rdquo; on the left — changes sync here too.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.specialDishes?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.badgeText = v; })} />
                    <Field label="Section Heading" value={hs.specialDishes?.heading} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.heading = v; })} />
                    <Field label="Explore Menu Button Text" value={hs.specialDishes?.viewMenuBtnText} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.viewMenuBtnText = v; })} />
                    <Field label="Dish Add Button Text" value={hs.specialDishes?.addBtnText} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.addBtnText = v; })} />
                  </div>
                  <Field label="Subtitle" multiline value={hs.specialDishes?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.subtitle = v; })} />
                  <ColorField label="Section Accent Color" value={hs.specialDishes?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.specialDishes.accentColor = v; })} />
                </div>
              )}

              {/* 5. 3D SPECIAL MENU */}
              {selectedHomeSection === 'specialMenu' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 5: 3D Special Menu Showcase</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Script Eyebrow Heading" value={hs.specialMenu?.heading} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.heading = v; })} />
                    <Field label="Main Big Headline" value={hs.specialMenu?.headline} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.headline = v; })} />
                    <Field label="Order Button Text" value={hs.specialMenu?.orderBtnText} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.orderBtnText = v; })} />
                  </div>
                  <Field label="Subtitle" multiline value={hs.specialMenu?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.subtitle = v; })} />
                  <MediaDropzone label="Section Backdrop Photo" accept="image/*" value={hs.specialMenu?.bgImageUrl} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.bgImageUrl = v; }, true)} />
                  <ColorField label="3D Showcase Accent Color" value={hs.specialMenu?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.specialMenu.accentColor = v; })} />
                </div>
              )}

              {/* 6. HOME ABOUT + PILLARS CRUD */}
              {selectedHomeSection === 'homeAbout' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 6: Editorial About Preview</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.homeAbout?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.badgeText = v; })} />
                    <Field label="Section Heading" value={hs.homeAbout?.heading} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.heading = v; })} />
                    <Field label="Primary Button Text" value={hs.homeAbout?.primaryBtnText} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.primaryBtnText = v; })} />
                    <Field label="Secondary Button Text" value={hs.homeAbout?.secondaryBtnText} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.secondaryBtnText = v; })} />
                    <Field label="Image Seal Text" value={hs.homeAbout?.sealText} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.sealText = v; })} />
                    <Field label="Quote Author" value={hs.homeAbout?.quoteAuthor} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.quoteAuthor = v; })} />
                  </div>
                  <Field label="Description" multiline value={hs.homeAbout?.description} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.description = v; })} />
                  <Field label="Chef Quote Text" multiline value={hs.homeAbout?.quoteText} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.quoteText = v; })} />
                  <MediaDropzone label="About Showcase Image" accept="image/*" value={hs.homeAbout?.imageUrl} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.imageUrl = v; }, true)} />
                  <ColorField label="About Accent Color" value={hs.homeAbout?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.accentColor = v; })} />

                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFA000]">4 Heritage Pillars (Add / Edit / Delete):</span>
                      <button
                        type="button"
                        onClick={() => updatePath((c) => {
                          c.homeSections.homeAbout.pillars.push({
                            num: `0${c.homeSections.homeAbout.pillars.length + 1}`,
                            title: 'New Heritage Pillar',
                            desc: 'Craftsmanship & fresh ingredients.',
                            tag: 'Quality',
                          });
                        }, true)}
                        className="px-3 py-1 rounded-lg bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add Pillar
                      </button>
                    </div>
                    {(hs.homeAbout?.pillars || []).map((pil, idx) => (
                      <div key={idx} className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">Pillar #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => updatePath((c) => { c.homeSections.homeAbout.pillars.splice(idx, 1); }, true)}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <Field label="Title" value={pil.title} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.pillars[idx].title = v; })} />
                          <Field label="Badge Tag" value={pil.tag} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.pillars[idx].tag = v; })} />
                        </div>
                        <Field label="Description" value={pil.desc} onChange={(v) => updatePath((c) => { c.homeSections.homeAbout.pillars[idx].desc = v; })} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. BRAND STORY */}
              {selectedHomeSection === 'brandStory' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 7: Brand Story</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.brandStory?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.badgeText = v; })} />
                    <Field label="Heading" value={hs.brandStory?.heading} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.heading = v; })} />
                  </div>
                  <Field label="Story Paragraph 1" multiline value={hs.brandStory?.p1} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.p1 = v; })} />
                  <Field label="Story Paragraph 2" multiline value={hs.brandStory?.p2} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.p2 = v; })} />
                  <MediaDropzone label="Story Image" accept="image/*" value={hs.brandStory?.imageUrl} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.imageUrl = v; }, true)} />
                  <ColorField label="Story Accent Color" value={hs.brandStory?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.brandStory.accentColor = v; })} />
                </div>
              )}

              {/* 8. GALLERY SECTION */}
              {selectedHomeSection === 'gallerySection' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 8: Atmosphere Gallery Preview</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.gallerySection?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.gallerySection.badgeText = v; })} />
                    <Field label="Heading" value={hs.gallerySection?.heading} onChange={(v) => updatePath((c) => { c.homeSections.gallerySection.heading = v; })} />
                    <Field label="See More Button Text" value={hs.gallerySection?.seeMoreBtnText} onChange={(v) => updatePath((c) => { c.homeSections.gallerySection.seeMoreBtnText = v; })} />
                  </div>
                  <Field label="Subtitle" multiline value={hs.gallerySection?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.gallerySection.subtitle = v; })} />
                  <ColorField label="Gallery Accent Color" value={hs.gallerySection?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.gallerySection.accentColor = v; })} />
                  <button
                    type="button"
                    onClick={() => handleSelectPage(CMS_PAGES.find((p) => p.id === 'gallery_page'))}
                    className="px-4 py-2 rounded-xl bg-[#FF5500]/20 border border-[#FF5500]/40 text-[#FFA000] text-xs font-bold cursor-pointer"
                  >
                    Manage Gallery Photos (Add / Edit / Delete) →
                  </button>
                </div>
              )}

              {/* 9. RESERVATION BANNER */}
              {selectedHomeSection === 'reservationBanner' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 9: Table Booking Banner</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.reservationBanner?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.badgeText = v; })} />
                    <Field label="Heading" value={hs.reservationBanner?.heading} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.heading = v; })} />
                    <Field label="Booking Button Text" value={hs.reservationBanner?.btnText} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.btnText = v; })} />
                  </div>
                  <Field label="Subtitle" multiline value={hs.reservationBanner?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.subtitle = v; })} />
                  <Field label="Footnote" value={hs.reservationBanner?.footnote} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.footnote = v; })} />
                  <MediaDropzone label="Banner Background Image" accept="image/*" value={hs.reservationBanner?.bgImageUrl} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.bgImageUrl = v; }, true)} />
                  <ColorField label="Banner Accent Color" value={hs.reservationBanner?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.reservationBanner.accentColor = v; })} />
                </div>
              )}

              {/* 10. REVIEWS / TESTIMONIALS + FULL CRUD */}
              {selectedHomeSection === 'reviewsSection' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 10: Customer Reviews & Testimonials</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.reviewsSection?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.badgeText = v; })} />
                    <Field label="Heading" value={hs.reviewsSection?.heading} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.heading = v; })} />
                    <Field label="Give Review Button Text" value={hs.reviewsSection?.giveReviewBtnText} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.giveReviewBtnText = v; })} />
                  </div>
                  <Field label="Subtitle" multiline value={hs.reviewsSection?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.subtitle = v; })} />
                  <ColorField label="Reviews Accent Color" value={hs.reviewsSection?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.accentColor = v; })} />

                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <span className="text-xs font-bold text-[#FFA000] block">Guest Testimonials (Add / Edit / Delete):</span>
                    {(hs.reviewsSection?.reviews || []).map((rev, idx) => (
                      <div key={rev.id || idx} className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">{rev.name} ({rev.rating}★)</span>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              updatePath((c) => { c.homeSections.reviewsSection.reviews.splice(idx, 1); }, true);
                            }}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <Field label="Guest Name" value={rev.name} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.reviews[idx].name = v; })} />
                          <Field label="Guest Title / Role" value={rev.role} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.reviews[idx].role = v; })} />
                          <Field label="Dish Ordered" value={rev.dishOrdered} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.reviews[idx].dishOrdered = v; })} />
                        </div>
                        <Field label="Review Comment" multiline value={rev.review} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.reviews[idx].review = v; })} />
                        <MediaDropzone label="Guest Avatar Image" accept="image/*" compact value={rev.avatar} onChange={(v) => updatePath((c) => { c.homeSections.reviewsSection.reviews[idx].avatar = v; }, true)} />
                      </div>
                    ))}
                    <div className="p-3 bg-white/[0.02] rounded-2xl border border-dashed border-white/15 space-y-2.5">
                      <span className="text-xs font-bold text-white block">+ Add New Guest Testimonial</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input type="text" placeholder="Guest Name" value={newReview.name} onChange={(e) => setNewReview({ ...newReview, name: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                        <input type="text" placeholder="Dish Ordered (optional)" value={newReview.dishOrdered} onChange={(e) => setNewReview({ ...newReview, dishOrdered: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                      </div>
                      <textarea rows={2} placeholder="Review quote..." value={newReview.review} onChange={(e) => setNewReview({ ...newReview, review: e.target.value })} className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newReview.name.trim() || !newReview.review.trim()) return;
                          sound.playChime();
                          updatePath((c) => {
                            c.homeSections.reviewsSection.reviews.unshift({
                              id: Date.now(),
                              name: newReview.name.trim(),
                              role: newReview.role || 'Verified Guest',
                              rating: Number(newReview.rating) || 5,
                              dishOrdered: newReview.dishOrdered || 'Chef Tasting Special',
                              review: newReview.review.trim(),
                              avatar: newReview.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                            });
                          }, true);
                          setNewReview({ name: '', role: 'Valued Guest', rating: 5, dishOrdered: '', review: '', avatar: '' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add Testimonial
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 11. FAQS */}
              {selectedHomeSection === 'faqSection' && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="font-serif font-bold text-lg text-white">Home Section 11: Frequently Asked Questions</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Badge Text" value={hs.faqSection?.badgeText} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.badgeText = v; })} />
                    <Field label="Heading" value={hs.faqSection?.heading} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.heading = v; })} />
                    <Field label="CTA Book Button Text" value={hs.faqSection?.ctaBtnText} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.ctaBtnText = v; })} />
                    <Field label="Contact Button Text" value={hs.faqSection?.contactBtnText} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.contactBtnText = v; })} />
                  </div>
                  <Field label="Subtitle" value={hs.faqSection?.subtitle} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.subtitle = v; })} />
                  <ColorField label="FAQ Accent Color" value={hs.faqSection?.accentColor} onChange={(v) => updatePath((c) => { c.homeSections.faqSection.accentColor = v; })} />

                  <div className="space-y-3 pt-2">
                    <span className="text-xs font-bold text-white/70 block">FAQ Questions & Answers (Edit or Delete):</span>
                    {(hs.faqSection?.faqs || []).map((f, idx) => (
                      <div key={idx} className="p-3 bg-black/40 rounded-2xl border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={f.q}
                            onChange={(e) => updatePath((c) => { c.homeSections.faqSection.faqs[idx].q = e.target.value; })}
                            className="flex-1 bg-black/60 border border-white/15 rounded-lg p-2 text-xs font-bold text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              updatePath((c) => { c.homeSections.faqSection.faqs.splice(idx, 1); }, true);
                            }}
                            className="p-2 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={f.a}
                          onChange={(e) => updatePath((c) => { c.homeSections.faqSection.faqs[idx].a = e.target.value; })}
                          className="w-full bg-black/60 border border-white/15 rounded-lg p-2 text-xs text-white/80"
                        />
                      </div>
                    ))}
                    <div className="p-3 bg-white/[0.02] rounded-2xl border border-dashed border-white/15 space-y-2">
                      <input type="text" placeholder="New FAQ Question..." value={newFaq.q} onChange={(e) => setNewFaq({ ...newFaq, q: e.target.value })} className="w-full bg-black/60 border border-white/15 rounded-lg p-2 text-xs text-white" />
                      <input type="text" placeholder="New FAQ Answer..." value={newFaq.a} onChange={(e) => setNewFaq({ ...newFaq, a: e.target.value })} className="w-full bg-black/60 border border-white/15 rounded-lg p-2 text-xs text-white" />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newFaq.q.trim()) return;
                          sound.playChime();
                          updatePath((c) => { c.homeSections.faqSection.faqs.push({ q: newFaq.q.trim(), a: newFaq.a.trim() }); }, true);
                          setNewFaq({ q: '', a: '' });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                      >
                        + Add FAQ Item
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 4: MENU PAGE & FULL DISH CRUD (ADD / EDIT / DELETE / STOCK) */}
          {/* ================================================================= */}
          {selectedPage === 'menu_page' && (
            <div className="space-y-6">
              <h3 className="font-serif font-bold text-xl text-white">Menu Page & All Dishes (Add, Edit, Delete & Stock)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Menu Page Hero Badge" value={pgs.menuPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.menuPage.heroBadge = v; })} />
                <Field label="Menu Page Hero Title" value={pgs.menuPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.menuPage.heroTitle = v; })} />
                <Field label="Order Button Text" value={pgs.menuPage?.orderBtnText} onChange={(v) => updatePath((c) => { c.pages.menuPage.orderBtnText = v; })} />
                <ColorField label="Menu Accent Color" value={pgs.menuPage?.accentColor} onChange={(v) => updatePath((c) => { c.pages.menuPage.accentColor = v; })} />
              </div>
              <Field label="Menu Page Hero Subtitle" multiline value={pgs.menuPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.menuPage.heroSubtitle = v; })} />
              <MediaDropzone label="Menu Page Header Image" accept="image/*" value={pgs.menuPage?.heroImg} onChange={(v) => updatePath((c) => { c.pages.menuPage.heroImg = v; }, true)} />

              {/* Edit Existing Dish Box */}
              {editingDish && (
                <div className="p-5 bg-[#19130F] border-2 border-[#FF5500] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#FFA000]">Editing Dish: {editingDish.name}</h4>
                    <button type="button" onClick={() => setEditingDish(null)} className="text-white/60 hover:text-white cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Field label="Dish Name" value={editingDish.name} onChange={(v) => setEditingDish({ ...editingDish, name: v })} />
                    <Field label="Category" value={editingDish.category} onChange={(v) => setEditingDish({ ...editingDish, category: v })} />
                    <Field label="Price ($)" value={String(editingDish.price)} onChange={(v) => setEditingDish({ ...editingDish, price: Number(v) || 0 })} />
                  </div>
                  <Field label="Description" multiline value={editingDish.description} onChange={(v) => setEditingDish({ ...editingDish, description: v })} />
                  <MediaDropzone label="Dish Photo (Drag & Drop)" accept="image/*" value={editingDish.img} onChange={(v) => setEditingDish({ ...editingDish, img: v })} />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.playChime();
                        updatePath((c) => {
                          if (editingDish.isCustom) {
                            c.pages.menuPage.customDishes = c.pages.menuPage.customDishes.map((d) =>
                              d.id === editingDish.id ? { ...editingDish, priceDisplay: `$${editingDish.price}` } : d
                            );
                          } else {
                            c.pages.menuPage.dishOverrides[editingDish.id] = {
                              name: editingDish.name,
                              category: editingDish.category,
                              price: Number(editingDish.price) || 15,
                              priceDisplay: `$${Number(editingDish.price) || 15}`,
                              description: editingDish.description,
                              img: editingDish.img,
                            };
                          }
                        }, true);
                        setEditingDish(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs cursor-pointer"
                    >
                      Save Dish Changes ✓
                    </button>
                    <button type="button" onClick={() => setEditingDish(null)} className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs cursor-pointer">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Add New Dish */}
              <div className="p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                <h4 className="font-bold text-sm text-white">+ Add New Dish to Website Menu</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input type="text" placeholder="Dish Name (e.g. Chicken Karahi)" value={newDish.name} onChange={(e) => setNewDish({ ...newDish, name: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                  <select value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white">
                    <option value="grills">Flame-Grill & Steaks (grills)</option>
                    <option value="pizzas">Artisan Pizzas (pizzas)</option>
                    <option value="burgers">Gourmet Burgers (burgers)</option>
                    <option value="pastas">Handmade Pastas (pastas)</option>
                    <option value="biryani">Biryani & Rice (biryani)</option>
                    <option value="starters">Starters & Tapas (starters)</option>
                    <option value="desserts">Desserts & Sweets (desserts)</option>
                    <option value="drinks">Artisanal Drinks (drinks)</option>
                  </select>
                  <input type="number" placeholder="Price ($)" value={newDish.price} onChange={(e) => setNewDish({ ...newDish, price: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                </div>
                <input type="text" placeholder="Short Description..." value={newDish.description} onChange={(e) => setNewDish({ ...newDish, description: e.target.value })} className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                <MediaDropzone label="Dish Photo (Drag & Drop or Paste URL)" accept="image/*" compact value={newDish.img} onChange={(v) => setNewDish({ ...newDish, img: v })} />
                <button
                  type="button"
                  onClick={() => {
                    if (!newDish.name.trim()) return;
                    sound.playChime();
                    updatePath((c) => {
                      c.pages.menuPage.customDishes.unshift({
                        id: `custom-${Date.now().toString().slice(-4)}`,
                        name: newDish.name.trim(),
                        category: newDish.category || 'grills',
                        price: Number(newDish.price) || 15,
                        priceDisplay: `$${Number(newDish.price) || 15}`,
                        description: newDish.description.trim() || 'Freshly prepared artisan dish.',
                        img: newDish.img || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
                        badge: '✨ New',
                      });
                    }, true);
                    setNewDish({ name: '', category: 'grills', price: '22', description: '', img: '' });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Dish to Live Website
                </button>
              </div>

              {/* All Dishes List with Edit, Delete & Stock */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-white">All Dishes ({mergedDishes.length}) — Edit, Delete, or Mark Sold Out</h4>
                  {hiddenIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updatePath((c) => { c.pages.menuPage.hiddenDishIds = []; }, true)}
                      className="text-xs text-[#FFA000] underline cursor-pointer"
                    >
                      Restore {hiddenIds.length} Deleted Dishes
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {mergedDishes.map((dish) => {
                    const isSoldOut = !!inventory[dish.id]?.isSoldOut;
                    return (
                      <div key={dish.id} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${isSoldOut ? 'bg-red-950/15 border-red-500/40' : 'bg-black/40 border-white/10'}`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={dish.img} alt={dish.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white block truncate">{dish.name}</span>
                            <span className="text-[10px] font-mono text-[#FFA000]">${dish.price} • {dish.category} • {isSoldOut ? 'Sold Out' : 'In Stock'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingDish(dish)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-[#FFA000]/20 text-white/70 hover:text-[#FFA000] cursor-pointer"
                            title="Edit Dish"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              updatePath((c) => {
                                if (dish.isCustom) {
                                  c.pages.menuPage.customDishes = c.pages.menuPage.customDishes.filter((x) => x.id !== dish.id);
                                } else {
                                  c.pages.menuPage.hiddenDishIds = [...c.pages.menuPage.hiddenDishIds, dish.id];
                                }
                              }, true);
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-red-400 cursor-pointer"
                            title="Delete Dish"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playPop();
                              setInventory(toggleDishStock(dish.id));
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                              isSoldOut ? 'bg-emerald-500 text-black' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                            }`}
                          >
                            {isSoldOut ? 'Restock' : 'Sold Out'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 5: OFFERS & BUNDLES CRUD */}
          {/* ================================================================= */}
          {selectedPage === 'offers_page' && (
            <div className="space-y-6">
              <h3 className="font-serif font-bold text-xl text-white">Offers Page & Combo Bundles (Add, Edit & Delete)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Offers Hero Badge" value={pgs.offersPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.offersPage.heroBadge = v; })} />
                <Field label="Offers Hero Title" value={pgs.offersPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.offersPage.heroTitle = v; })} />
                <Field label="VIP Card Badge" value={pgs.offersPage?.vipBadge} onChange={(v) => updatePath((c) => { c.pages.offersPage.vipBadge = v; })} />
                <Field label="VIP Card Title" value={pgs.offersPage?.vipTitle} onChange={(v) => updatePath((c) => { c.pages.offersPage.vipTitle = v; })} />
                <Field label="VIP Button Text" value={pgs.offersPage?.vipBtnText} onChange={(v) => updatePath((c) => { c.pages.offersPage.vipBtnText = v; })} />
              </div>
              <Field label="Offers Hero Subtitle" multiline value={pgs.offersPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.offersPage.heroSubtitle = v; })} />
              <MediaDropzone label="Offers Hero Header Image" accept="image/*" value={pgs.offersPage?.heroImg} onChange={(v) => updatePath((c) => { c.pages.offersPage.heroImg = v; }, true)} />

              <div className="space-y-3 pt-3 border-t border-white/10">
                <h4 className="font-bold text-sm text-white">Combo Deals & Feast Bundles:</h4>
                {(pgs.offersPage?.bundles || []).map((b, idx) => (
                  <div key={b.id || idx} className="p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFA000]">Bundle #{idx + 1}: {b.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          updatePath((c) => { c.pages.offersPage.bundles.splice(idx, 1); }, true);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Field label="Bundle Name" value={b.name} onChange={(v) => updatePath((c) => { c.pages.offersPage.bundles[idx].name = v; })} />
                      <Field label="Offer Price" value={b.discountPrice} onChange={(v) => updatePath((c) => { c.pages.offersPage.bundles[idx].discountPrice = v; c.pages.offersPage.bundles[idx].usd = Number(v.replace(/[^0-9.]/g, '')) || 39; })} />
                      <Field label="Original Price" value={b.originalPrice} onChange={(v) => updatePath((c) => { c.pages.offersPage.bundles[idx].originalPrice = v; })} />
                    </div>
                    <MediaDropzone label="Bundle Photo (Drag & Drop)" accept="image/*" value={b.img} onChange={(v) => updatePath((c) => { c.pages.offersPage.bundles[idx].img = v; }, true)} />
                  </div>
                ))}

                <div className="p-4 bg-white/[0.02] border border-dashed border-white/15 rounded-2xl space-y-3">
                  <span className="text-xs font-bold text-white block">+ Add New Combo Deal / Bundle</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="text" placeholder="Bundle Name" value={newBundle.name} onChange={(e) => setNewBundle({ ...newBundle, name: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                    <input type="text" placeholder="Offer Price ($39)" value={newBundle.discountPrice} onChange={(e) => setNewBundle({ ...newBundle, discountPrice: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                    <input type="text" placeholder="Serves 3-4" value={newBundle.serves} onChange={(e) => setNewBundle({ ...newBundle, serves: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                  </div>
                  <MediaDropzone label="Bundle Photo" accept="image/*" compact value={newBundle.img} onChange={(v) => setNewBundle({ ...newBundle, img: v })} />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBundle.name.trim()) return;
                      sound.playChime();
                      updatePath((c) => {
                        c.pages.offersPage.bundles.push({
                          id: `bundle-${Date.now().toString().slice(-4)}`,
                          ...newBundle,
                          name: newBundle.name.trim(),
                          usd: Number(newBundle.discountPrice.replace(/[^0-9.]/g, '')) || 39,
                          includes: ['Signature Main Course', 'Fresh Sides & Chilled Drinks'],
                          img: newBundle.img || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
                        });
                      }, true);
                      setNewBundle({ name: '', discountPrice: '$39', originalPrice: '$55', serves: 'Serves 3-4', savings: 'Save $16', badge: '🔥 Special Combo', img: '' });
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Offer Bundle
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 6: ABOUT PAGE & FOUNDERS CRUD */}
          {/* ================================================================= */}
          {selectedPage === 'about_page' && (
            <div className="space-y-5">
              <h3 className="font-serif font-bold text-xl text-white">About Us Page & Founders (Add, Edit & Delete)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Hero Badge" value={pgs.aboutPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.aboutPage.heroBadge = v; })} />
                <Field label="Hero Title" value={pgs.aboutPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.aboutPage.heroTitle = v; })} />
                <Field label="Founders Section Heading" value={pgs.aboutPage?.foundersHeading} onChange={(v) => updatePath((c) => { c.pages.aboutPage.foundersHeading = v; })} />
                <Field label="Bottom CTA Button Text" value={pgs.aboutPage?.ctaBtnText} onChange={(v) => updatePath((c) => { c.pages.aboutPage.ctaBtnText = v; })} />
              </div>
              <Field label="About Hero Subtitle" multiline value={pgs.aboutPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.aboutPage.heroSubtitle = v; })} />
              <MediaDropzone label="About Hero Banner Image" accept="image/*" value={pgs.aboutPage?.heroImg} onChange={(v) => updatePath((c) => { c.pages.aboutPage.heroImg = v; }, true)} />

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white/70">Founders & Leadership Profiles:</span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playChime();
                      updatePath((c) => {
                        c.pages.aboutPage.founders.push({
                          name: 'New Co-Founder',
                          role: 'Leadership Director',
                          bio: 'Dedicated to warm hospitality and culinary craft.',
                          img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80',
                        });
                      }, true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Founder
                  </button>
                </div>
                {(pgs.aboutPage?.founders || []).map((f, idx) => (
                  <div key={idx} className="p-4 bg-black/40 rounded-2xl border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFA000]">Founder #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          updatePath((c) => { c.pages.aboutPage.founders.splice(idx, 1); }, true);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Founder Name" value={f.name} onChange={(v) => updatePath((c) => { c.pages.aboutPage.founders[idx].name = v; })} />
                      <Field label="Title / Role" value={f.role} onChange={(v) => updatePath((c) => { c.pages.aboutPage.founders[idx].role = v; })} />
                    </div>
                    <Field label="Bio" multiline value={f.bio} onChange={(v) => updatePath((c) => { c.pages.aboutPage.founders[idx].bio = v; })} />
                    <MediaDropzone label="Portrait Photo (Drag & Drop)" accept="image/*" value={f.img} onChange={(v) => updatePath((c) => { c.pages.aboutPage.founders[idx].img = v; }, true)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 7: CHEFS PAGE & TEAM CRUD */}
          {/* ================================================================= */}
          {selectedPage === 'chefs_page' && (
            <div className="space-y-5">
              <h3 className="font-serif font-bold text-xl text-white">Master Chefs Page & Team (Add, Edit & Delete)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Hero Badge" value={pgs.chefsPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.chefsPage.heroBadge = v; })} />
                <Field label="Hero Title" value={pgs.chefsPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.chefsPage.heroTitle = v; })} />
                <Field label="Head Chef Name" value={pgs.chefsPage?.spotlightName} onChange={(v) => updatePath((c) => { c.pages.chefsPage.spotlightName = v; })} />
                <Field label="Head Chef Role" value={pgs.chefsPage?.spotlightRole} onChange={(v) => updatePath((c) => { c.pages.chefsPage.spotlightRole = v; })} />
              </div>
              <Field label="Chefs Hero Subtitle" multiline value={pgs.chefsPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.chefsPage.heroSubtitle = v; })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MediaDropzone label="Chefs Header Image" accept="image/*" value={pgs.chefsPage?.heroImg} onChange={(v) => updatePath((c) => { c.pages.chefsPage.heroImg = v; }, true)} />
                <MediaDropzone label="Head Chef Portrait" accept="image/*" value={pgs.chefsPage?.spotlightImg} onChange={(v) => updatePath((c) => { c.pages.chefsPage.spotlightImg = v; }, true)} />
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white/70">Culinary Brigade Members:</span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playChime();
                      updatePath((c) => {
                        c.pages.chefsPage.team.push({
                          name: 'Chef Bilal',
                          role: 'Tandoor & Charcoal Grill Master',
                          heritage: 'Multan',
                          experience: '10 Years',
                          bio: 'Specializes in smoky seekh kebabs and karahi.',
                          signature: 'Royal Mutton Karahi',
                          signaturePrice: '$24',
                          image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=80',
                        });
                      }, true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Chef
                  </button>
                </div>
                {(pgs.chefsPage?.team || []).map((ch, idx) => (
                  <div key={idx} className="p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FFA000]">Chef #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          updatePath((c) => { c.pages.chefsPage.team.splice(idx, 1); }, true);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Chef Name" value={ch.name} onChange={(v) => updatePath((c) => { c.pages.chefsPage.team[idx].name = v; })} />
                      <Field label="Specialty Role" value={ch.role} onChange={(v) => updatePath((c) => { c.pages.chefsPage.team[idx].role = v; })} />
                    </div>
                    <MediaDropzone label="Chef Photo" accept="image/*" value={ch.image} onChange={(v) => updatePath((c) => { c.pages.chefsPage.team[idx].image = v; }, true)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 8: GALLERY (IMAGES ONLY — DRAG & DROP + EDIT/DELETE BY ID) */}
          {/* ================================================================= */}
          {selectedPage === 'gallery_page' && (
            <div className="space-y-5">
              <h3 className="font-serif font-bold text-xl text-white">Gallery Page & Home Gallery (Images Only — Drag & Drop)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Gallery Hero Badge" value={pgs.galleryPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.galleryPage.heroBadge = v; })} />
                <Field label="Gallery Hero Title" value={pgs.galleryPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.galleryPage.heroTitle = v; })} />
              </div>
              <Field label="Gallery Hero Subtitle" value={pgs.galleryPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.galleryPage.heroSubtitle = v; })} />
              <MediaDropzone label="Gallery Page Banner Image" accept="image/*" value={pgs.galleryPage?.heroImg} onChange={(v) => updatePath((c) => { c.pages.galleryPage.heroImg = v; }, true)} />

              <div className="p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                <h4 className="font-bold text-sm text-white">+ Upload / Drag & Drop New Photo to Gallery</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" placeholder="Title (e.g. Live BBQ Fire)" value={newMedia.title} onChange={(e) => setNewMedia({ ...newMedia, title: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                  <input type="text" placeholder="Category (Dining Hall, Kitchen, Dishes)" value={newMedia.category} onChange={(e) => setNewMedia({ ...newMedia, category: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2.5 text-xs text-white" />
                </div>
                <MediaDropzone label="Drop Image Here" accept="image/*" value={newMedia.url} onChange={(v) => setNewMedia({ ...newMedia, url: v })} />
                <button
                  type="button"
                  onClick={() => {
                    if (!newMedia.url) return;
                    sound.playChime();
                    updatePath((c) => {
                      c.homeSections.gallerySection.mediaItems.unshift({
                        id: `gal-${Date.now().toString().slice(-4)}`,
                        title: newMedia.title || 'Restaurant Moment',
                        subtitle: newMedia.category,
                        category: newMedia.category || 'Dining Hall',
                        type: 'image',
                        url: newMedia.url,
                      });
                    }, true);
                    setNewMedia({ title: '', category: 'Dining Hall', url: '' });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Photo to Live Gallery
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {galleryPhotos.map((item) => (
                  <div key={item.id} className="bg-black/40 border border-white/10 rounded-2xl p-3 space-y-2">
                    <img src={item.url} alt={item.title} className="w-full h-28 object-cover rounded-xl" />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updatePath((c) => {
                          const target = c.homeSections.gallerySection.mediaItems.find((x) => x.id === item.id);
                          if (target) target.title = e.target.value;
                        })
                      }
                      className="w-full bg-black/60 border border-white/15 rounded-lg p-1.5 text-xs font-bold text-white"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-white/50 uppercase">photo • {item.category}</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          updatePath((c) => {
                            c.homeSections.gallerySection.mediaItems = c.homeSections.gallerySection.mediaItems.filter(
                              (x) => x.id !== item.id
                            );
                          }, true);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 9: BLOG PAGE CRUD */}
          {/* ================================================================= */}
          {selectedPage === 'blog_page' && (
            <div className="space-y-5">
              <h3 className="font-serif font-bold text-xl text-white">Blog & Culinary Stories (Add, Edit & Delete)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Blog Hero Badge" value={pgs.blogPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.blogPage.heroBadge = v; })} />
                <Field label="Blog Hero Title" value={pgs.blogPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.blogPage.heroTitle = v; })} />
              </div>
              <Field label="Blog Hero Subtitle" value={pgs.blogPage?.heroSubtitle} onChange={(v) => updatePath((c) => { c.pages.blogPage.heroSubtitle = v; })} />

              <div className="space-y-3">
                {(pgs.blogPage?.articles || []).map((art, idx) => (
                  <div key={art.id || idx} className="p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FFA000]">Article #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          updatePath((c) => { c.pages.blogPage.articles.splice(idx, 1); }, true);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Article Title" value={art.title} onChange={(v) => updatePath((c) => { c.pages.blogPage.articles[idx].title = v; })} />
                      <Field label="Author" value={art.author} onChange={(v) => updatePath((c) => { c.pages.blogPage.articles[idx].author = v; })} />
                    </div>
                    <Field label="Excerpt / Story Text" multiline value={art.excerpt} onChange={(v) => updatePath((c) => { c.pages.blogPage.articles[idx].excerpt = v; })} />
                    <MediaDropzone label="Cover Photo (Drag & Drop)" accept="image/*" value={art.img} onChange={(v) => updatePath((c) => { c.pages.blogPage.articles[idx].img = v; }, true)} />
                  </div>
                ))}

                <div className="p-4 bg-white/[0.02] border border-dashed border-white/15 rounded-2xl space-y-3">
                  <span className="text-xs font-bold text-white block">+ Publish New Story / Post</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input type="text" placeholder="Article Headline..." value={newArticle.title} onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                    <input type="text" placeholder="Short Story Summary..." value={newArticle.excerpt} onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })} className="bg-black/60 border border-white/15 rounded-xl p-2 text-xs text-white" />
                  </div>
                  <MediaDropzone label="Article Cover Photo" accept="image/*" compact value={newArticle.img} onChange={(v) => setNewArticle({ ...newArticle, img: v })} />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newArticle.title.trim()) return;
                      sound.playChime();
                      updatePath((c) => {
                        c.pages.blogPage.articles.unshift({
                          id: `art-${Date.now().toString().slice(-4)}`,
                          date: 'Dec 2026',
                          ...newArticle,
                          title: newArticle.title.trim(),
                          img: newArticle.img || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
                        });
                      }, true);
                      setNewArticle({ title: '', category: 'Culinary', author: 'Chef Matteo', img: '', excerpt: '' });
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add Blog Story
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 10: CONTACT & DETAIL PAGES */}
          {/* ================================================================= */}
          {selectedPage === 'contact_page' && (
            <div className="space-y-6">
              <h3 className="font-serif font-bold text-xl text-white">Contact Info & Dish/Bundle Detail Pages</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Phone Number" value={websiteCMS.phone} onChange={(v) => updatePath((c) => { c.phone = v; })} />
                <Field label="WhatsApp Number" value={websiteCMS.whatsapp} onChange={(v) => updatePath((c) => { c.whatsapp = v; })} />
                <Field label="Email Address" value={websiteCMS.email} onChange={(v) => updatePath((c) => { c.email = v; })} />
                <Field label="Opening Hours" value={websiteCMS.openingHours} onChange={(v) => updatePath((c) => { c.openingHours = v; })} />
              </div>
              <Field label="Physical Restaurant Address" value={websiteCMS.address} onChange={(v) => updatePath((c) => { c.address = v; })} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
                <Field label="Contact Page Hero Badge" value={pgs.contactPage?.heroBadge} onChange={(v) => updatePath((c) => { c.pages.contactPage.heroBadge = v; })} />
                <Field label="Contact Page Hero Title" value={pgs.contactPage?.heroTitle} onChange={(v) => updatePath((c) => { c.pages.contactPage.heroTitle = v; })} />
                <Field label="Contact Form Submit Button Text" value={pgs.contactPage?.submitBtnText} onChange={(v) => updatePath((c) => { c.pages.contactPage.submitBtnText = v; })} />
                <Field label="Dish Detail Order Button Text" value={pgs.detailPages?.dishOrderBtnText} onChange={(v) => updatePath((c) => { c.pages.detailPages.dishOrderBtnText = v; })} />
                <Field label="Bundle Detail Order Button Text" value={pgs.detailPages?.bundleOrderBtnText} onChange={(v) => updatePath((c) => { c.pages.detailPages.bundleOrderBtnText = v; })} />
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 11: ADMIN RMS & RIDER PORTAL CMS */}
          {/* ================================================================= */}
          {selectedPage === 'rms_portal' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif font-bold text-xl text-white">Admin RMS & Rider Portal CMS</h3>
                  <p className="text-xs text-white/50">
                    Customize the Restaurant Management System (`:3001`) and Rider App (`:3002`) branding, logo, colors, visibility, and tab titles live.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updatePath((c) => { c.rmsPortal = { ...(INITIAL_CMS.rmsPortal || {}) }; }, true)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-white/70 cursor-pointer"
                >
                  Reset RMS Branding
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Field
                    label="RMS Admin Portal Title"
                    value={websiteCMS.rmsPortal?.portalTitle}
                    onChange={(v) => updatePath((c) => { c.rmsPortal.portalTitle = v; })}
                    placeholder="e.g. Koyla / Flavoro RMS"
                  />
                  <Field
                    label="RMS Header Subtitle"
                    value={websiteCMS.rmsPortal?.portalSubtitle}
                    onChange={(v) => updatePath((c) => { c.rmsPortal.portalSubtitle = v; })}
                  />
                  <Field
                    label="Thermal Invoice Footer Note"
                    value={websiteCMS.rmsPortal?.receiptFooterNote}
                    onChange={(v) => updatePath((c) => { c.rmsPortal.receiptFooterNote = v; })}
                  />
                </div>
                <MediaDropzone
                  label="RMS Admin Portal Logo (Drag & Drop or Upload)"
                  value={websiteCMS.rmsPortal?.logoUrl || ''}
                  onChange={(url) => updatePath((c) => { c.rmsPortal.logoUrl = url; }, true)}
                />
              </div>

              {/* RMS Colors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/10">
                <ColorField
                  label="RMS Accent Color"
                  value={websiteCMS.rmsPortal?.primaryColor || '#FF5500'}
                  onChange={(v) => updatePath((c) => { c.rmsPortal.primaryColor = v; })}
                />
                <ColorField
                  label="RMS Secondary Highlight"
                  value={websiteCMS.rmsPortal?.accentColor || '#FFA000'}
                  onChange={(v) => updatePath((c) => { c.rmsPortal.accentColor = v; })}
                />
                <ColorField
                  label="RMS Canvas Background"
                  value={websiteCMS.rmsPortal?.backgroundColor || '#070504'}
                  onChange={(v) => updatePath((c) => { c.rmsPortal.backgroundColor = v; })}
                />
                <ColorField
                  label="RMS Header / Card Surface"
                  value={websiteCMS.rmsPortal?.cardBgColor || '#120F0D'}
                  onChange={(v) => updatePath((c) => { c.rmsPortal.cardBgColor = v; })}
                />
              </div>

              {/* Toggle Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <label className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-white block">Show Top Shift KPI Counters</span>
                    <span className="text-[10px] text-white/45">Today&apos;s Sales, Online, Physical, Seated Tables</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={websiteCMS.rmsPortal?.showKpiStrip !== false}
                    onChange={(e) => updatePath((c) => { c.rmsPortal.showKpiStrip = e.target.checked; }, true)}
                    className="w-4 h-4 accent-[#FF5500]"
                  />
                </label>

                <label className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-white block">Show Fast Role Switcher Strip</span>
                    <span className="text-[10px] text-white/45">Owner / Manager / Chef / Staff / Reception bar</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={websiteCMS.rmsPortal?.showRoleSwitcherBar !== false}
                    onChange={(e) => updatePath((c) => { c.rmsPortal.showRoleSwitcherBar = e.target.checked; }, true)}
                    className="w-4 h-4 accent-[#FF5500]"
                  />
                </label>
              </div>

              {/* Custom 8 Tab Labels */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Rename RMS Navigation Tabs</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'sales_money', label: 'Tab 1 Label' },
                    { key: 'online_orders', label: 'Tab 2 Label' },
                    { key: 'rider_dispatch', label: 'Tab 3 Label' },
                    { key: 'offline_orders', label: 'Tab 4 Label' },
                    { key: 'tables', label: 'Tab 5 Label' },
                    { key: 'cms', label: 'Tab 6 Label' },
                    { key: 'staff_payroll', label: 'Tab 7 Label' },
                    { key: 'owner_permissions', label: 'Tab 8 Label' },
                  ].map((tb) => (
                    <Field
                      key={tb.key}
                      label={tb.label}
                      value={websiteCMS.rmsPortal?.tabLabels?.[tb.key] || ''}
                      onChange={(v) => updatePath((c) => { c.rmsPortal.tabLabels[tb.key] = v; })}
                    />
                  ))}
                </div>
              </div>

              {/* Rider Portal Branding */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Rider Delivery App (:3002) Copy</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Rider App Title"
                    value={websiteCMS.rmsPortal?.riderPortalTitle || ''}
                    onChange={(v) => updatePath((c) => { c.rmsPortal.riderPortalTitle = v; })}
                  />
                  <Field
                    label="Rider App Subtitle"
                    value={websiteCMS.rmsPortal?.riderPortalSubtitle || ''}
                    onChange={(v) => updatePath((c) => { c.rmsPortal.riderPortalSubtitle = v; })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Built-In Live Interactive Website Preview */}
        {showPreview && (
          <div className="lg:col-span-5 bg-[#120F0D] border border-[#FF5500]/35 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[82vh] sticky top-4">
            {/* Preview Toolbar */}
            <div className="px-4 py-3 border-b border-white/10 bg-black/60 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-white">Live Website Preview</span>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={previewPath}
                  onChange={(e) => setPreviewPath(e.target.value)}
                  className="bg-black/80 border border-white/15 rounded-lg px-2 py-1 text-[11px] font-mono text-[#FFA000] outline-none"
                >
                  {PREVIEW_ROUTES.map((rt) => (
                    <option key={rt.path} value={rt.path}>
                      {rt.label} ({rt.path})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg cursor-pointer ${previewDevice === 'desktop' ? 'bg-[#FF5500] text-white' : 'bg-white/5 text-white/60'}`}
                  title="Desktop View"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`p-1.5 rounded-lg cursor-pointer ${previewDevice === 'tablet' ? 'bg-[#FF5500] text-white' : 'bg-white/5 text-white/60'}`}
                  title="Tablet View (768px)"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg cursor-pointer ${previewDevice === 'mobile' ? 'bg-[#FF5500] text-white' : 'bg-white/5 text-white/60'}`}
                  title="Mobile View (390px)"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewNonce((n) => n + 1)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 cursor-pointer"
                  title="Reload Preview"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Viewport Container */}
            <div className="flex-1 bg-[#050403] overflow-auto flex justify-center p-2">
              <div
                style={{
                  width:
                    previewDevice === 'mobile'
                      ? '390px'
                      : previewDevice === 'tablet'
                      ? '768px'
                      : '100%',
                }}
                className="h-full transition-all duration-300 rounded-2xl overflow-hidden border border-white/10 bg-[#070504] shadow-2xl"
              >
                <iframe
                  key={`${previewPath}-${previewNonce}`}
                  src={`${publicOrigin}${previewPath}`}
                  title="Live Website CMS Preview"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
