import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sound } from '../../utils/audio';

// Category Definitions with Icons
const CATEGORIES = [
  { id: 'all', label: 'All Creations', icon: '✨' },
  { id: 'pizzas', label: 'Artisan Pizzas', icon: '🍕' },
  { id: 'grills', label: 'Steaks & Flame-Grill', icon: '🥩' },
  { id: 'burgers', label: 'Gourmet Burgers', icon: '🍔' },
  { id: 'pastas', label: 'Handmade Pastas', icon: '🍝' },
  { id: 'biryani', label: 'Biryani & Rice', icon: '🍚' },
  { id: 'starters', label: 'Starters & Tapas', icon: '🍤' },
  { id: 'desserts', label: 'Desserts & Sweets', icon: '🍰' },
  { id: 'drinks', label: 'Artisanal Drinks', icon: '🍹' },
];

// Dietary filter options
const DIETARY_FILTERS = [
  { id: 'all', label: 'All Dietaries' },
  { id: 'chef', label: '⭐ Chef Special' },
  { id: 'bestseller', label: '👑 Bestseller' },
  { id: 'veg', label: '🌱 Vegetarian' },
  { id: 'spicy', label: '🔥 Spicy' },
  { id: 'gf', label: '🌾 Gluten-Free' },
];

// Comprehensive 30+ Dish Menu Catalog
export const MENU_ITEMS = [
  // 1. ARTISAN PIZZAS
  {
    id: 'pizza-truffle-funghi',
    category: 'pizzas',
    name: 'Truffle & Wild Funghi Pizza',
    price: 22,
    priceDisplay: '$22',
    description: 'Slow-fermented sourdough crust, cremini & chanterelle mushrooms, white truffle oil, and fior di latte mozzarella.',
    dietary: ['chef', 'veg'],
    prepTime: '14 mins',
    calories: '780 kcal',
    img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pizza-margherita-dop',
    category: 'pizzas',
    name: 'Classic Margherita D.O.P.',
    price: 18,
    priceDisplay: '$18',
    description: 'San Marzano tomato coulis, fresh buffalo mozzarella, hand-torn Genovese basil, cold-pressed olive oil.',
    dietary: ['veg', 'bestseller'],
    prepTime: '12 mins',
    calories: '690 kcal',
    img: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pizza-diavola-flame',
    category: 'pizzas',
    name: 'Calabrian Diavola Rustica',
    price: 21,
    priceDisplay: '$21',
    description: 'Spicy artisanal soppressata, fiery Calabrian hot honey drizzle, smoked scamorza cheese, and fresh oregano.',
    dietary: ['spicy', 'bestseller'],
    prepTime: '15 mins',
    calories: '840 kcal',
    img: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pizza-quattro-formaggi',
    category: 'pizzas',
    name: 'Quattro Formaggi al Tartufo',
    price: 23,
    priceDisplay: '$23',
    description: 'Gorgonzola dolce, aged pecorino, parmesan reggiano 24-month, fior di latte, and lavender thyme honey.',
    dietary: ['veg'],
    prepTime: '14 mins',
    calories: '820 kcal',
    img: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=600&q=80',
  },

  // 2. STEAKS & FLAME-GRILL
  {
    id: 'steak-black-angus-ribeye',
    category: 'grills',
    name: 'Prime Black Angus Ribeye 12oz',
    price: 38,
    priceDisplay: '$38',
    description: '45-day dry-aged Angus ribeye seared over charcoal embers, served with roasted bone marrow garlic butter and rosemary.',
    dietary: ['chef', 'bestseller', 'gf'],
    prepTime: '22 mins',
    calories: '920 kcal',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'grill-lamb-chops',
    category: 'grills',
    name: 'Rosemary Charred Lamb Chops',
    price: 34,
    priceDisplay: '$34',
    description: 'New Zealand lamb cutlets marinated in pomegranate molasses, garlic, mint chimichurri, and charred baby carrots.',
    dietary: ['chef', 'gf'],
    prepTime: '20 mins',
    calories: '760 kcal',
    img: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'grill-peri-peri-chicken',
    category: 'grills',
    name: 'Flame-Roasted Peri-Peri Half Chicken',
    price: 24,
    priceDisplay: '$24',
    description: 'Corn-fed half chicken slow-roasted with fiery bird’s eye chili marinade, grilled sweet corn, and citrus garlic glaze.',
    dietary: ['spicy', 'bestseller', 'gf'],
    prepTime: '18 mins',
    calories: '680 kcal',
    img: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'grill-salmon-fillet',
    category: 'grills',
    name: 'Cedar Plank Atlantic Salmon',
    price: 29,
    priceDisplay: '$29',
    description: 'Pan-seared Atlantic salmon with dill-caper emulsion, charred lemon, and grilled asparagus spears.',
    dietary: ['chef', 'gf'],
    prepTime: '16 mins',
    calories: '590 kcal',
    img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80',
  },

  // 3. GOURMET BURGERS
  {
    id: 'burger-truffle-wagyu',
    category: 'burgers',
    name: 'Truffle Wagyu Melt Burger',
    price: 19,
    priceDisplay: '$19',
    description: 'Double Wagyu smash patty, aged Gruyère melt, black garlic truffle aioli, balsamic caramelized onion jam on toasted brioche.',
    dietary: ['chef', 'bestseller'],
    prepTime: '15 mins',
    calories: '890 kcal',
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'burger-smoky-bbq-bacon',
    category: 'burgers',
    name: 'Smoky Bourbon BBQ Burger',
    price: 17,
    priceDisplay: '$17',
    description: 'Angus beef patty, smoked applewood turkey bacon, double cheddar, crispy onion rings, and house bourbon BBQ glaze.',
    dietary: ['bestseller'],
    prepTime: '14 mins',
    calories: '840 kcal',
    img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'burger-nashville-hot-chicken',
    category: 'burgers',
    name: 'Nashville Hot Crispy Chicken',
    price: 16,
    priceDisplay: '$16',
    description: 'Buttermilk soaked fried chicken thigh dipped in chili lard oil, vinegar slaw, house dill pickles, and comeback sauce.',
    dietary: ['spicy', 'bestseller'],
    prepTime: '13 mins',
    calories: '780 kcal',
    img: 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'wrap-royal-shawarma',
    category: 'burgers',
    name: 'Royal Roasted Chicken Shawarma Wrap',
    price: 14,
    priceDisplay: '$14',
    description: 'Spit-roasted herb chicken, whipped toum garlic spread, Persian pickles, sumac onion, rolled in toasted flatbread.',
    dietary: ['chef'],
    prepTime: '10 mins',
    calories: '610 kcal',
    img: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=600&q=80',
  },

  // 4. HANDMADE PASTAS
  {
    id: 'pasta-black-truffle-fettuccine',
    category: 'pastas',
    name: 'Black Truffle Fettuccine al Burro',
    price: 24,
    priceDisplay: '$24',
    description: 'Hand-extruded golden egg fettuccine tossed in Normandy butter, grated black truffle, and 30-month Parmigiano.',
    dietary: ['chef', 'veg'],
    prepTime: '14 mins',
    calories: '670 kcal',
    img: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281745?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pasta-lobster-ravioli',
    category: 'pastas',
    name: 'Maine Lobster & Saffron Ravioli',
    price: 28,
    priceDisplay: '$28',
    description: 'Handmade pillow ravioli stuffed with sweet Maine lobster ricotta, bathed in a saffron lobster bisque reduction with tarragon.',
    dietary: ['chef'],
    prepTime: '16 mins',
    calories: '620 kcal',
    img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pasta-rigatoni-arrabbiata',
    category: 'pastas',
    name: 'Rigatoni all’Arrabbiata Piccante',
    price: 17,
    priceDisplay: '$17',
    description: 'Al dente bronze-cut rigatoni, fiery San Marzano tomato sauce, garlic chips, Calabrian chili flakes, and fresh pecorino.',
    dietary: ['spicy', 'veg'],
    prepTime: '12 mins',
    calories: '540 kcal',
    img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
  },

  // 5. BIRYANI & RICE
  {
    id: 'rice-hyderabadi-dum-biryani',
    category: 'biryani',
    name: 'Royal Hyderabadi Mutton Dum Biryani',
    price: 22,
    priceDisplay: '$22',
    description: 'Aged long-grain basmati sealed with tender mutton cuts in dough-sealed handi with saffron milk, kewra, and fried shallots.',
    dietary: ['chef', 'bestseller', 'spicy', 'gf'],
    prepTime: '18 mins',
    calories: '860 kcal',
    img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'rice-chicken-tikka-biryani',
    category: 'biryani',
    name: 'Smoked Chicken Tikka Biryani',
    price: 19,
    priceDisplay: '$19',
    description: 'Charcoal-infused boneless chicken tikka layered with fragrant spiced basmati, fresh mint, and served with cucumber raita.',
    dietary: ['bestseller', 'gf'],
    prepTime: '15 mins',
    calories: '780 kcal',
    img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'rice-zaffrani-pulao',
    category: 'biryani',
    name: 'Saffron Pistachio Jewel Pulao',
    price: 15,
    priceDisplay: '$15',
    description: 'Kashmiri saffron-infused basmati rice with golden raisins, toasted pistachios, edible silver leaf, and cardamom.',
    dietary: ['veg', 'gf'],
    prepTime: '12 mins',
    calories: '490 kcal',
    img: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
  },

  // 6. STARTERS & TAPAS
  {
    id: 'starter-truffle-parm-fries',
    category: 'starters',
    name: 'Crispy Truffle Parmesan Fries',
    price: 9,
    priceDisplay: '$9',
    description: 'Double-cooked Russet potato batons tossed in white truffle essence, chopped Italian parsley, and showered in 24-mo parmesan.',
    dietary: ['bestseller', 'veg'],
    prepTime: '8 mins',
    calories: '440 kcal',
    img: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'starter-crispy-calamari',
    category: 'starters',
    name: 'Golden Salt & Pepper Calamari',
    price: 14,
    priceDisplay: '$14',
    description: 'Tender baby squid flash-fried with cracked Sichuan peppercorn, roasted chili peppers, and smoked garlic aioli.',
    dietary: ['chef', 'spicy'],
    prepTime: '10 mins',
    calories: '410 kcal',
    img: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'starter-burrata-heirloom',
    category: 'starters',
    name: 'Pugliese Burrata & Heirloom Tomatoes',
    price: 16,
    priceDisplay: '$16',
    description: 'Creamy 250g whole burrata cheese, rainbow heirloom tomatoes, basil seed oil, aged Modena balsamic pearls, and grilled ciabatta.',
    dietary: ['veg', 'chef'],
    prepTime: '8 mins',
    calories: '490 kcal',
    img: 'https://images.unsplash.com/photo-1592417817098-8f3d69102353?auto=format&fit=crop&w=600&q=80',
  },

  // 7. DESSERTS & PATISSERIE
  {
    id: 'dessert-molten-lava',
    category: 'desserts',
    name: 'Valrhona Dark Chocolate Molten Cake',
    price: 12,
    priceDisplay: '$12',
    description: '70% Valrhona dark chocolate cake with warm flowing ganache center, Tahitian vanilla bean gelato, and raspberry dust.',
    dietary: ['chef', 'bestseller', 'veg'],
    prepTime: '12 mins',
    calories: '580 kcal',
    img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'dessert-pistachio-tiramisu',
    category: 'desserts',
    name: 'Bronte Pistachio Tiramisù al Bacio',
    price: 11,
    priceDisplay: '$11',
    description: 'Espresso-soaked savoiardi biscuits, Sicilian Bronte pistachio mascarpone cream, dark cocoa nibs, and toasted emerald nuts.',
    dietary: ['veg'],
    prepTime: '6 mins',
    calories: '510 kcal',
    img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'dessert-creme-brulee',
    category: 'desserts',
    name: 'Madagascar Vanilla Crème Brûlée',
    price: 10,
    priceDisplay: '$10',
    description: 'Silk custard infused with Madagascar vanilla beans, topped with a glass-like caramelized sugar crust and wild blackberries.',
    dietary: ['veg', 'gf'],
    prepTime: '6 mins',
    calories: '440 kcal',
    img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  },

  // 8. ARTISANAL DRINKS & MOCKTAILS
  {
    id: 'drink-smoked-blood-orange',
    category: 'drinks',
    name: 'Smoked Rosemary Blood Orange Fizz',
    price: 8,
    priceDisplay: '$8',
    description: 'Fresh Sicilian blood orange reduction, smoked rosemary sprig, sparkling elderflower tonic, and crushed mountain ice.',
    dietary: ['chef', 'veg', 'gf'],
    prepTime: '5 mins',
    calories: '110 kcal',
    img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'drink-passion-mint-cooler',
    category: 'drinks',
    name: 'Wild Passionfruit & Mint Refresher',
    price: 7,
    priceDisplay: '$7',
    description: 'Cold-pressed purple passionfruit pulp, muddled spearmint, lime elixir, sparkling soda, and golden edible shimmer.',
    dietary: ['bestseller', 'veg', 'gf'],
    prepTime: '4 mins',
    calories: '95 kcal',
    img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'drink-iced-spanish-latte',
    category: 'drinks',
    name: 'Double-Shot Iced Spanish Latte',
    price: 6.5,
    priceDisplay: '$6.50',
    description: 'Specialty Ethiopian single-origin espresso pulled over velvety condensed milk and organic whole milk over diamond cubes.',
    dietary: ['veg', 'gf'],
    prepTime: '4 mins',
    calories: '180 kcal',
    img: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
  },
];

export default function FullMenuCatalog({ onAddToCart, cart = [], onOpenCart }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDietary, setSelectedDietary] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('book'); // 'book' (classic menu) | 'grid' (visual cards)
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  // Filtered Menu Items
  const filteredDishes = useMemo(() => {
    return MENU_ITEMS.filter((dish) => {
      // Category Filter
      if (selectedCategory !== 'all' && dish.category !== selectedCategory) {
        return false;
      }
      // Dietary Filter
      if (selectedDietary !== 'all' && !dish.dietary.includes(selectedDietary)) {
        return false;
      }
      // Search Query
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = dish.name.toLowerCase().includes(query);
        const matchesDesc = dish.description.toLowerCase().includes(query);
        const matchesCategory = dish.category.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCategory) {
          return false;
        }
      }
      return true;
    });
  }, [selectedCategory, selectedDietary, searchQuery]);

  // Handle Add to Cart with sound and visual cue
  const handleAdd = (dish) => {
    sound.playPop();
    setRecentlyAddedId(dish.id);
    setTimeout(() => setRecentlyAddedId((curr) => (curr === dish.id ? null : curr)), 1200);

    if (onAddToCart) {
      onAddToCart({
        id: dish.id,
        name: dish.name,
        priceDisplay: dish.priceDisplay,
        usd: dish.price,
        img: dish.img,
      });
    }
  };

  // Helper to get cart quantity for item
  const getItemQty = (id) => {
    const found = cart.find((item) => item.id === id);
    return found ? found.qty : 0;
  };

  return (
    <section id="menu" className="relative bg-[#070504] py-24 px-4 md:px-8 text-white overflow-hidden scroll-mt-20">
      
      {/* Ambient Radial Flame Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle,rgba(255,85,0,0.06)_0%,transparent_70%)] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(248,177,44,0.04)_0%,transparent_70%)] pointer-events-none -z-10" />

      {/* Decorative Top Hairline Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#F8B12C]/40 to-transparent mb-16" />

      <div className="max-w-7xl mx-auto">
        
        {/* =========================================================================
            1. SECTION HEADER
        ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-[#F8B12C]/70" />
            <span className="font-script text-[#F8B12C] text-xl md:text-2xl tracking-wider">
              ~ Discover Our Culinary Craft ~
            </span>
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-[#F8B12C]/70" />
          </div>

          <h2 className="font-serif font-bold text-4xl sm:text-5xl md:text-6xl text-white tracking-tight">
            The Grand <span className="text-[#FF5500] italic">Flavoro</span> Menu
          </h2>

          <p className="mt-4 text-[#A8A199] font-sans text-sm md:text-base leading-relaxed">
            Every creation is prepared to order using authentic wood embers, DOP-certified ingredients, and artisanal recipes perfected across generations.
          </p>
        </div>

        {/* =========================================================================
            2. CONTROL BAR: SEARCH, DIETARY FILTER & VIEW TOGGLE
        ========================================================================= */}
        <div className="bg-[#120F0D]/90 backdrop-blur-md border border-white/[0.08] rounded-2xl p-4 md:p-5 mb-10 shadow-[0_15px_35px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            
            {/* Search Input Box */}
            <div className="relative w-full lg:w-80">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                🔍
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, ingredients..."
                className="w-full bg-[#1A1512] text-sm text-white placeholder-white/40 pl-11 pr-9 py-2.5 rounded-xl border border-white/[0.08] focus:border-[#FF5500] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs bg-white/10 rounded-full w-5 h-5 flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Dietary Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 scrollbar-none">
              {DIETARY_FILTERS.map((df) => {
                const isActive = selectedDietary === df.id;
                return (
                  <button
                    key={df.id}
                    onClick={() => {
                      sound.playPop();
                      setSelectedDietary(df.id);
                    }}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                      isActive
                        ? 'bg-[#FF5500] text-black font-semibold shadow-[0_0_15px_rgba(255,85,0,0.35)]'
                        : 'bg-white/[0.04] text-[#D4CFC9] hover:bg-white/[0.08] border border-white/[0.06]'
                    }`}
                  >
                    {df.label}
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle: Classic Book vs Visual Grid */}
            <div className="flex items-center bg-[#1A1512] border border-white/[0.08] p-1 rounded-xl self-end lg:self-auto shrink-0">
              <button
                onClick={() => {
                  sound.playPop();
                  setViewMode('book');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'book'
                    ? 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-black font-bold shadow-md'
                    : 'text-[#A8A199] hover:text-white'
                }`}
                title="Classic Restaurant Menu Book Layout"
              >
                <span>📜</span>
                <span>Classic Menu</span>
              </button>

              <button
                onClick={() => {
                  sound.playPop();
                  setViewMode('grid');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-[#FF5500] to-[#E64A00] text-black font-bold shadow-md'
                    : 'text-[#A8A199] hover:text-white'
                }`}
                title="Visual Card Grid Layout"
              >
                <span>🍱</span>
                <span>Photo Grid</span>
              </button>
            </div>

          </div>
        </div>

        {/* =========================================================================
            3. CATEGORY PILL TABS WITH DISH COUNTS
        ========================================================================= */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-12 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = cat.id === 'all'
              ? MENU_ITEMS.length
              : MENU_ITEMS.filter((item) => item.category === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => {
                  sound.playPop();
                  setSelectedCategory(cat.id);
                }}
                className={`group flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FF5500] to-[#F8B12C] text-black font-bold shadow-[0_4px_20px_rgba(255,85,0,0.35)] scale-105'
                    : 'bg-[#120F0D] text-[#D4CFC9] hover:bg-[#1A1512] hover:text-white border border-white/[0.08]'
                }`}
              >
                <span className="text-base">{cat.icon}</span>
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-sans transition-colors ${
                    isActive ? 'bg-black/20 text-black font-bold' : 'bg-white/10 text-white/60'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results Count & Current Filter readout */}
        <div className="flex items-center justify-between text-xs text-[#8E867E] mb-6 px-1">
          <span>
            Showing <strong className="text-white">{filteredDishes.length}</strong> culinary dishes
            {searchQuery && (
              <span> matching "<span className="text-[#FF5500]">{searchQuery}</span>"</span>
            )}
          </span>
          {cart.length > 0 && onOpenCart && (
            <button
              onClick={onOpenCart}
              className="text-[#F8B12C] hover:underline flex items-center gap-1.5"
            >
              <span>🛒 {cart.reduce((sum, item) => sum + item.qty, 0)} items in cart</span>
              <span>→</span>
            </button>
          )}
        </div>

        {/* =========================================================================
            4. MENU PRESENTATION (DUAL MODES)
        ========================================================================= */}

        {filteredDishes.length === 0 ? (
          <div className="text-center py-20 bg-[#120F0D]/60 rounded-2xl border border-white/[0.06] p-8">
            <span className="text-5xl block mb-4">🍽️</span>
            <h3 className="font-serif text-2xl text-white font-semibold">No dishes found</h3>
            <p className="text-sm text-[#8E867E] mt-2 max-w-sm mx-auto">
              We couldn't find any dishes matching your current search or dietary filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedDietary('all');
              }}
              className="mt-5 px-5 py-2 rounded-full text-xs font-semibold bg-[#FF5500] text-black hover:bg-[#E64A00] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'book' ? (

          /* =======================================================================
             MODE A: CLASSIC FINE-DINING MENU BOOK SPREAD (TWO-COLUMN WITH LEADER DOTS)
          ======================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-8">
            {filteredDishes.map((dish) => {
              const qtyInCart = getItemQty(dish.id);
              const isRecentlyAdded = recentlyAddedId === dish.id;

              return (
                <div
                  key={dish.id}
                  className="group relative bg-[#120F0D]/75 hover:bg-[#181310] border border-white/[0.06] hover:border-[#FF5500]/40 rounded-2xl p-4 sm:p-5 transition-all duration-300 shadow-[0_10px_25px_rgba(0,0,0,0.4)] flex gap-4 items-start"
                >
                  {/* Circular Food Thumbnail with Hover Zoom */}
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-white/10 group-hover:border-[#FF5500]/50 transition-colors">
                    <img
                      src={dish.img}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    {dish.dietary.includes('chef') && (
                      <span className="absolute top-1 left-1 bg-black/80 backdrop-blur-sm text-[#F8B12C] text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                        ★ Chef
                      </span>
                    )}
                  </div>

                  {/* Dish Details & Leader Dots */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-serif font-bold text-base sm:text-lg text-white group-hover:text-[#F8B12C] transition-colors truncate">
                        {dish.name}
                      </h4>

                      {/* Price Display */}
                      <span className="font-serif font-bold text-lg text-[#FF5500] shrink-0">
                        {dish.priceDisplay}
                      </span>
                    </div>

                    {/* Dotted Leader Line */}
                    <div className="w-full border-b border-dashed border-white/15 my-1.5" />

                    {/* Dish Description */}
                    <p className="text-xs text-[#A8A199] font-sans line-clamp-2 leading-relaxed mb-3">
                      {dish.description}
                    </p>

                    {/* Meta Badges & Inline Add Button */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {dish.prepTime && (
                          <span className="text-[10px] text-[#8E867E] bg-white/[0.04] px-2 py-0.5 rounded-md">
                            ⏱ {dish.prepTime}
                          </span>
                        )}
                        {dish.calories && (
                          <span className="text-[10px] text-[#8E867E] bg-white/[0.04] px-2 py-0.5 rounded-md">
                            🔥 {dish.calories}
                          </span>
                        )}
                        {dish.dietary.includes('veg') && (
                          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                            🌱 Veg
                          </span>
                        )}
                        {dish.dietary.includes('spicy') && (
                          <span className="text-[10px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                            🌶️ Spicy
                          </span>
                        )}
                      </div>

                      {/* Add Button */}
                      <button
                        onClick={() => handleAdd(dish)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                          isRecentlyAdded
                            ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                            : qtyInCart > 0
                            ? 'bg-[#FF5500]/20 text-[#FF5500] border border-[#FF5500]/40 hover:bg-[#FF5500] hover:text-black'
                            : 'bg-white/[0.08] text-white hover:bg-[#FF5500] hover:text-black border border-white/10'
                        }`}
                      >
                        {isRecentlyAdded ? (
                          <span>Added ✓</span>
                        ) : qtyInCart > 0 ? (
                          <span>In Cart ({qtyInCart}) +</span>
                        ) : (
                          <span>+ Add</span>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

        ) : (

          /* =======================================================================
             MODE B: VISUAL GOURMET CARD GRID
          ======================================================================= */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredDishes.map((dish) => {
              const qtyInCart = getItemQty(dish.id);
              const isRecentlyAdded = recentlyAddedId === dish.id;

              return (
                <div
                  key={dish.id}
                  className="group relative bg-[#120F0D] hover:bg-[#181310] border border-white/[0.08] hover:border-[#FF5500]/50 rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-1.5 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.6)]"
                >
                  {/* Top Image Showcase */}
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden">
                    <img
                      src={dish.img}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#120F0D] via-transparent to-black/40" />

                    {/* Quality Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {dish.dietary.includes('chef') && (
                        <span className="bg-black/75 backdrop-blur-md text-[#F8B12C] text-[11px] font-bold px-2.5 py-1 rounded-full border border-[#F8B12C]/30 shadow-sm">
                          ⭐ Chef Pick
                        </span>
                      )}
                      {dish.dietary.includes('bestseller') && (
                        <span className="bg-[#FF5500] text-black text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                          👑 Popular
                        </span>
                      )}
                    </div>

                    {/* Prep & Calorie Float */}
                    <div className="absolute bottom-2 left-3 flex items-center gap-2 text-[10px] text-[#D4CFC9] bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full">
                      <span>⏱ {dish.prepTime}</span>
                      <span>•</span>
                      <span>🔥 {dish.calories}</span>
                    </div>

                    {/* Price Pill Floating */}
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md border border-[#FF5500]/40 text-[#FF5500] font-serif font-bold text-base px-3 py-1 rounded-full shadow-lg">
                      {dish.priceDisplay}
                    </div>
                  </div>

                  {/* Bottom Content Body */}
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-lg text-white group-hover:text-[#F8B12C] transition-colors leading-snug">
                        {dish.name}
                      </h4>
                      <p className="mt-2 text-xs text-[#A8A199] font-sans leading-relaxed line-clamp-2">
                        {dish.description}
                      </p>
                    </div>

                    {/* CTA Footer */}
                    <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {dish.dietary.includes('veg') && (
                          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-medium">
                            🌱 Veg
                          </span>
                        )}
                        {dish.dietary.includes('spicy') && (
                          <span className="text-[10px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full font-medium">
                            🌶️ Spicy
                          </span>
                        )}
                        {dish.dietary.includes('gf') && (
                          <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full font-medium">
                            🌾 Gluten-Free
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleAdd(dish)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1.5 ${
                          isRecentlyAdded
                            ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                            : qtyInCart > 0
                            ? 'bg-[#FF5500] text-black hover:bg-[#E64A00] shadow-[0_4px_15px_rgba(255,85,0,0.3)]'
                            : 'bg-white/[0.08] text-white hover:bg-[#FF5500] hover:text-black border border-white/10'
                        }`}
                      >
                        {isRecentlyAdded ? (
                          <span>Added ✓</span>
                        ) : qtyInCart > 0 ? (
                          <span>Add More ({qtyInCart})</span>
                        ) : (
                          <span>Order Dish →</span>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Decorative Bottom Hairline Arc */}
      <div className="max-w-6xl mx-auto h-px bg-gradient-to-r from-transparent via-[#F8B12C]/40 to-transparent mt-20" />

    </section>
  );
}
