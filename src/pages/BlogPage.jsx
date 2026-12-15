import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Clock, User, ArrowRight, Sparkles, Tag, Check, Download, Mail, X } from 'lucide-react';
import { sound } from '../utils/audio';

const ARTICLES = [
  {
    id: 'sourdough-alchemy',
    featured: true,
    title: 'The Alchemy of 48-Hour Cold Sourdough: Why Time is Our Best Ingredient',
    category: 'Culinary Craft',
    author: 'Chef Matteo Moretti',
    readTime: '6 min read',
    date: 'February 2026',
    excerpt:
      'In a world driven by instant gratification, our dough takes two entire days of temperature-controlled fermentation to unlock complex sugars, light honeycomb crusts, and effortless digestibility.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
    content: `True Neapolitan pizza cannot be rushed. When flour meets water and our 15-year heirloom mother culture, an intricate microbial transformation begins. Over 48 hours at exactly 4°C, complex wheat starches break down into simpler aromatic sugars, producing lactic acid notes and creating microscopic pockets of carbon dioxide that burst into airy honeycombs when exposed to our 800°F oak hearth.`,
  },
  {
    id: 'san-marzano-secrets',
    title: 'The Secret of San Marzano Tomatoes: Volcanic Soil and Mediterranean Sun',
    category: 'Farm & Harvest',
    author: 'Isabella Rossi',
    readTime: '4 min read',
    date: 'January 2026',
    excerpt:
      'Why genuine D.O.P. tomatoes grown in the volcanic shadows of Mount Vesuvius produce a natural sweetness that needs zero added sugar.',
    image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'wood-vs-charcoal',
    title: 'Charcoal vs. Wood: The Physics of Flavor Development in Fine Steaks',
    category: 'Flame Science',
    author: 'Tariq Al-Mansoor',
    readTime: '5 min read',
    date: 'January 2026',
    excerpt:
      'How acacia charcoal provides the intense 1000°F sear required for the Maillard reaction, while cured hickory chips infuse sweet phenolic aromatics into dry-aged beef.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'botanical-shrubs',
    title: 'Non-Alcoholic Botanical Shrubs: Reimagining the Fine Dining Glass',
    category: 'Mixology & Cellar',
    author: 'Marco Vieri',
    readTime: '4 min read',
    date: 'December 2025',
    excerpt:
      'Exploring the complex world of macerated fruit vinegars, sparkling herbal infusions, and smoked rosemary reductions as serious gastronomy pairings.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sicilian-pistachio',
    title: 'From Bronte Orchards to Your Plate: The Green Gold of Sicily',
    category: 'Origins',
    author: 'Chef Matteo Moretti',
    readTime: '5 min read',
    date: 'November 2025',
    excerpt:
      'A personal journey visiting the volcanic terraced groves of Bronte to source the deep emerald pistachios used in our sourdough bomboloni.',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
  },
];

export default function BlogPage({ onNavigateHome, onOpenBooking, cms }) {
  const [activeArticle, setActiveArticle] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const pg = cms?.pages?.blogPage || {};

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      sound.playChime();
      setNewsletterSuccess(true);
    }
  };

  const blogList = (pg.articles && pg.articles.length > 0)
    ? pg.articles.map((a, i) => ({
        ...a,
        image: a.img || a.image,
        readTime: a.readTime || '4 min read',
        content: a.content || [a.excerpt || ''],
        featured: i === 0,
      }))
    : ARTICLES;
  const featured = blogList.find((a) => a.featured) || blogList[0];
  const regularArticles = blogList.filter((a) => a.id !== featured?.id);

  return (
    <div className="min-h-screen bg-[#070504] text-white selection:bg-[#FF5500] selection:text-black pt-28 pb-24">
      {/* 1. Page Header with Ambient Backlight */}
      <section className="relative px-6 py-12 md:py-16 text-center overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,85,0,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070504]/50 via-transparent to-[#070504] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">
            <span className="w-8 h-px bg-[#FF5500]/40" />
            <span>{pg.heroBadge || 'The Culinary Journal'}</span>
            <span className="w-8 h-px bg-[#FF5500]/40" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white">
            {pg.heroTitle || 'Stories from the Wood-Fired Hearth'}
          </h1>

          <p className="text-sm md:text-base text-white/70 max-w-2xl mx-auto font-light leading-relaxed">
            {pg.heroSubtitle || 'Recipes, fermentation science, farm origins, and dining philosophies directly from the chefs and sommeliers of Flavoro.'}
          </p>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-center gap-2 text-xs text-white/40 pt-1 font-mono">
            <button
              onClick={() => {
                sound.playPop();
                if (onNavigateHome) onNavigateHome();
              }}
              className="hover:text-[#FF5500] transition-colors"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-[#FF5500]">Culinary Journal</span>
          </div>
        </div>
      </section>

      {/* 2. Featured Cover Story */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div
          onClick={() => {
            sound.playPop();
            setActiveArticle(featured);
          }}
          className="group cursor-pointer bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-3xl overflow-hidden transition-all duration-500 shadow-2xl hover:shadow-[#FF5500]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Cover Photo */}
          <div className="lg:col-span-7 relative aspect-[16/10] overflow-hidden bg-black">
            <img
              src={featured.image}
              alt={featured.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4 bg-[#FF5500] text-black text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
              Cover Feature
            </div>
          </div>

          {/* Cover Editorial Content */}
          <div className="lg:col-span-5 p-6 lg:p-10 space-y-4">
            <div className="flex items-center gap-3 text-xs text-white/50">
              <span className="text-[#FF5500] font-semibold">{featured.category}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {featured.readTime}</span>
            </div>

            <h2 className="font-serif font-black text-2xl sm:text-3xl md:text-4xl text-white group-hover:text-[#FF5500] transition-colors leading-tight">
              {featured.title}
            </h2>

            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-light">
              {featured.excerpt}
            </p>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <User className="w-3.5 h-3.5 text-[#FF5500]" />
                <span>{featured.author}</span>
              </div>
              <span className="text-xs text-[#FF5500] font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Read Story <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Categorized Article Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-semibold tracking-[0.25em] text-[#FF5500] uppercase">Dispatches from the Kitchen</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">Techniques, Heritage & Science</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {regularArticles.map((article) => (
            <div
              key={article.id}
              onClick={() => {
                sound.playPop();
                setActiveArticle(article);
              }}
              className="group cursor-pointer bg-[#120F0D] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col justify-between"
            >
              <div className="relative aspect-[16/11] overflow-hidden bg-black">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-[10px] text-[#FF5500] font-semibold px-2.5 py-1 rounded-full border border-white/10">
                  {article.category}
                </div>
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-white/40 mb-2">
                    <Clock className="w-3 h-3 text-[#FF5500]" />
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="font-serif font-bold text-lg text-white group-hover:text-[#FF5500] transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-white/60 line-clamp-2 mt-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-white/50">
                  <span>{article.author}</span>
                  <span className="text-[#FF5500] font-semibold group-hover:translate-x-1 transition-transform">Read →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Article Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setActiveArticle(null)}
          >
            <div
              className="bg-[#120F0D] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveArticle(null)}
                className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-4">
                <span className="px-3 py-1 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-bold uppercase tracking-wider">
                  {activeArticle.category}
                </span>

                <h2 className="font-serif font-black text-2xl sm:text-3xl text-white">
                  {activeArticle.title}
                </h2>

                <div className="flex items-center gap-3 text-xs text-white/50 pb-3 border-b border-white/[0.08]">
                  <span>By {activeArticle.author}</span>
                  <span>•</span>
                  <span>{activeArticle.date}</span>
                  <span>•</span>
                  <span>{activeArticle.readTime}</span>
                </div>

                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  className="w-full aspect-[16/9] object-cover rounded-2xl border border-white/10"
                />

                <p className="text-sm text-white/80 leading-relaxed font-light pt-2">
                  {activeArticle.content || activeArticle.excerpt}
                </p>

                <p className="text-sm text-white/80 leading-relaxed font-light">
                  At Flavoro, we believe true gastronomy requires sharing knowledge openly with our patrons. Experience this preparation live at our Multan hearth counter.
                </p>

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <button
                    onClick={() => {
                      sound.playPop();
                      setActiveArticle(null);
                      if (onOpenBooking) onOpenBooking();
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#FF5500] text-black font-bold text-xs uppercase tracking-wider hover:bg-[#FFA000] transition-all"
                  >
                    Book Hearth Counter
                  </button>
                  <button
                    onClick={() => setActiveArticle(null)}
                    className="text-xs text-white/60 hover:text-white"
                  >
                    Close Story
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. VIP Newsletter & Journal Dispatch Capture */}
      <section className="max-w-4xl mx-auto px-6 mt-16">
        <div className="bg-gradient-to-r from-[#17120E] via-[#241A14] to-[#17120E] border border-[#FF5500]/30 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="max-w-xl mx-auto space-y-4">
            <Mail className="w-10 h-10 text-[#FF5500] mx-auto" />
            <h3 className="font-serif font-black text-2xl sm:text-3xl text-white">
              Subscribe to the Hearth Journal
            </h3>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Receive monthly secret recipes, private dinner invitations, and seasonal harvest stories delivered directly to your inbox.
            </p>

            {newsletterSuccess ? (
              <p className="text-xs text-emerald-400 font-semibold pt-2">
                ✓ You are now subscribed to Flavoro Hearth Journal dispatches!
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="w-full sm:flex-1 bg-black/60 border border-white/15 rounded-xl py-3 px-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#FF5500]"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#FFA000] text-black font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Join Readers
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
