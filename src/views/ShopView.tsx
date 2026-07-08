import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { Search, SlidersHorizontal, Eye, ShoppingBag, RotateCcw, ChevronDown, Check } from 'lucide-react';
import { QuickViewModal } from '../components/QuickViewModal';
import { motion, AnimatePresence } from 'motion/react';

export const ShopView: React.FC = () => {
  const { products, categories, activeCategory, setActiveCategory, setSelectedProductId, setView } = useApp();

  // Search and Filter States
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(600);
  const [showPromoOnly, setShowPromoOnly] = useState(false);
  const [sortOption, setSortOption] = useState<'newest' | 'price-asc' | 'price-desc' | 'best-sellers'>('newest');

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Mobile Filters Modal State
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Get queries from global window search triggers
  useEffect(() => {
    const globalSearch = (window as any).shopSearchQuery;
    if (globalSearch) {
      setLocalSearchQuery(globalSearch);
      (window as any).shopSearchQuery = ''; // Clear it
    }
  }, []);

  // Standard sizes
  const clothesSizes = ['PP', 'P', 'M', 'G', 'GG'];
  const shoeSizes = ['38', '39', '40', '41', '42', '43', '44'];

  const handleSizeToggle = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const resetFilters = () => {
    setLocalSearchQuery('');
    setSelectedSizes([]);
    setPriceRange(600);
    setShowPromoOnly(false);
    setActiveCategory(null);
  };

  const handleProductClick = (productId: string) => {
    setSelectedProductId(productId);
    setView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter & Sort Logic
  const filteredProducts = products
    .filter((prod) => {
      // 1. Status Check
      if (prod.status !== 'active') return false;

      // 2. Category Filter
      if (activeCategory && prod.category !== activeCategory) return false;

      // 3. Search Query Filter
      if (
        localSearchQuery &&
        !prod.name.toLowerCase().includes(localSearchQuery.toLowerCase()) &&
        !prod.description.toLowerCase().includes(localSearchQuery.toLowerCase())
      ) {
        return false;
      }

      // 4. Promo Filter
      if (showPromoOnly && !prod.promoPrice) return false;

      // 5. Price Filter
      const currentPrice = prod.promoPrice || prod.price;
      if (currentPrice > priceRange) return false;

      // 6. Sizes Filter
      if (selectedSizes.length > 0) {
        const hasSizeMatch = selectedSizes.some((sz) => {
          const stock = prod.sizes[sz];
          return stock && stock > 0;
        });
        if (!hasSizeMatch) return false;
      }

      return true;
    })
    .sort((a, b) => {
      const priceA = a.promoPrice || a.price;
      const priceB = b.promoPrice || b.price;

      if (sortOption === 'price-asc') return priceA - priceB;
      if (sortOption === 'price-desc') return priceB - priceA;
      if (sortOption === 'best-sellers') return b.salesCount - a.salesCount;
      return b.createdAt - a.createdAt; // newest default
    });

  return (
    <div className="font-sans text-white min-h-screen py-10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Section */}
        <div className="relative rounded-3xl overflow-hidden py-16 px-8 bg-neutral-950 border border-white/5 text-center mb-10 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gold-500/5 rounded-full blur-[100px] pointer-events-none" />
          <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">COLEÇÃO COMPLETA</p>
          <h1 className="text-3xl sm:text-4xl font-display font-black text-white uppercase mt-1">GABRIELL CATÁLOGO</h1>
          <p className="text-xs text-gray-500 max-w-md mx-auto mt-2 leading-relaxed">
            Filtre nossas peças exclusivas de streetwear casual, hoodies confortáveis, moletons pesados e calçados premium de luxo.
          </p>
        </div>

        {/* Toolbar: Search input & Sort selectors */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/2 border border-white/10 p-4 rounded-none mb-8">
          <div className="relative w-full md:max-w-sm">
            <input
              type="text"
              placeholder="Pesquisar no catálogo..."
              value={localSearchQuery}
              onChange={(e) => setLocalSearchQuery(e.target.value)}
              className="w-full bg-neutral-950/80 border border-white/10 rounded-none px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-gold-400 font-mono"
            />
            <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>

          <div className="flex items-center justify-between w-full md:w-auto gap-4">
            {/* Mobile Filters Toggle Button */}
            <button
              onClick={() => setShowMobileFilters(true)}
              className="md:hidden px-4 py-2.5 bg-white/5 border border-white/10 rounded-none text-xs font-semibold flex items-center gap-1.5 font-mono uppercase tracking-wider"
            >
              <SlidersHorizontal size={14} /> Filtros
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 hidden sm:inline font-mono uppercase tracking-wider text-[10px]">Ordenar por:</span>
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="appearance-none bg-neutral-950/80 border border-white/10 rounded-none pl-4 pr-10 py-2.5 text-xs text-white font-semibold focus:outline-none focus:border-gold-400 cursor-pointer font-mono uppercase tracking-wider"
                >
                  <option value="newest">Lançamentos</option>
                  <option value="best-sellers">Mais Procurados</option>
                  <option value="price-asc">Menor Preço</option>
                  <option value="price-desc">Maior Preço</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-8 items-start">
          
          {/* LEFT COLUMN: DESKTOP FILTERS SIDEBAR */}
          <aside className="w-64 hidden md:block shrink-0 bg-[#0a0a0a] p-6 border border-white/10 rounded-none space-y-6">
            
            {/* 1. Category filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                CATEGORIA
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={`text-xs text-left py-1 font-semibold transition-colors ${
                    activeCategory === null ? 'text-gold-400' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Todas Categorias
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`text-xs text-left py-1 font-semibold transition-colors flex justify-between items-center ${
                      activeCategory === cat.id ? 'text-gold-400' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Promo Only filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                OPÇÕES
              </h4>
              <button
                onClick={() => setShowPromoOnly(!showPromoOnly)}
                className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  showPromoOnly ? 'bg-gold-500 border-gold-500 text-black' : 'border-white/20'
                }`}>
                  {showPromoOnly && <Check size={10} />}
                </div>
                <span>Apenas Promoções</span>
              </button>
            </div>

            {/* 3. Price slider filter */}
            <div className="space-y-3">
              <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                PREÇO MÁXIMO
              </h4>
              <div className="space-y-1.5">
                <input
                  type="range"
                  min="50"
                  max="800"
                  step="10"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-gold-500 bg-neutral-800 h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                  <span>R$ 50,00</span>
                  <span className="text-gold-400 font-bold">Até R$ {priceRange.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 4. Sizes filter */}
            <div className="space-y-4">
              <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                TAMANHOS ROUPA
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {clothesSizes.map((sz) => {
                  const isSel = selectedSizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      onClick={() => handleSizeToggle(sz)}
                      className={`w-9 h-9 text-[10px] font-mono font-bold rounded-none border transition-all ${
                        isSel 
                          ? 'bg-gold-400 border-gold-400 text-black' 
                          : 'bg-white/2 border-white/10 text-white hover:border-white/20'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                CALÇADOS
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {shoeSizes.map((sz) => {
                  const isSel = selectedSizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      onClick={() => handleSizeToggle(sz)}
                      className={`w-9 h-9 text-[10px] font-mono font-bold rounded-none border transition-all ${
                        isSel 
                          ? 'bg-gold-400 border-gold-400 text-black' 
                          : 'bg-white/2 border-white/10 text-white hover:border-white/20'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reset Filters button */}
            <button
              onClick={resetFilters}
              className="w-full py-2.5 bg-white/2 border border-white/10 hover:border-white/25 hover:bg-white/5 rounded-none text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw size={13} /> Limpar Filtros
            </button>
          </aside>

          {/* RIGHT COLUMN: PRODUCTS CATALOG GRID */}
          <main className="flex-1 space-y-6">
            
            {/* Result count status */}
            <p className="text-xs text-gray-500">
              Mostrando <span className="text-white font-semibold">{filteredProducts.length}</span> produtos encontrados
            </p>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-24 space-y-4 rounded-none bg-neutral-950/20 border border-dashed border-white/10">
                <p className="text-sm text-gray-400">Nenhum produto corresponde aos seus filtros atuais.</p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 bg-gold-400 text-black font-semibold text-xs tracking-wider rounded-none hover:bg-white"
                >
                  Limpar Filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => {
                  const hasPromo = !!prod.promoPrice;
                  return (
                    <motion.div
                      layout
                      key={prod.id}
                      className="group flex flex-col justify-between"
                    >
                      {/* Card Container */}
                      <div className="relative rounded-none overflow-hidden bg-white/2 border border-white/10 aspect-square cursor-pointer hover:border-gold-400/50 transition-colors duration-300">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          onClick={() => handleProductClick(prod.id)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Badges */}
                        <div className="absolute top-4 left-4 flex flex-col gap-1">
                          {hasPromo && (
                            <span className="bg-red-500 text-white font-display font-bold text-[9px] tracking-widest px-2.5 py-1 rounded-none shadow">
                              PROMO
                            </span>
                          )}
                          {prod.salesCount > 30 && (
                            <span className="bg-gold-400 text-black font-display font-bold text-[9px] tracking-widest px-2.5 py-1 rounded-none shadow">
                              POPULAR
                            </span>
                          )}
                        </div>

                        {/* Interactive Drawer triggers */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                          <button
                            onClick={() => setQuickViewProduct(prod)}
                            className="w-10 h-10 rounded-none bg-white text-black hover:bg-gold-400 hover:text-black transition-all flex items-center justify-center shadow"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => handleProductClick(prod.id)}
                            className="w-10 h-10 rounded-none bg-white text-black hover:bg-gold-400 hover:text-black transition-all flex items-center justify-center shadow"
                          >
                            <ShoppingBag size={15} />
                          </button>
                        </div>
                      </div>

                      {/* Product Details info */}
                      <div className="mt-4 space-y-1 text-left">
                        <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                          GC STREETWEAR
                        </p>
                        <h3
                          onClick={() => handleProductClick(prod.id)}
                          className="font-display font-bold text-sm text-white hover:text-gold-400 transition-colors cursor-pointer line-clamp-1"
                        >
                          {prod.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          {hasPromo ? (
                            <>
                              <span className="text-sm font-mono font-bold text-white">
                                R$ {prod.promoPrice?.toFixed(2)}
                              </span>
                              <span className="text-xs font-mono text-gray-500 line-through">
                                R$ {prod.price.toFixed(2)}
                              </span>
                            </>
                          ) : (
                            <span className="text-sm font-mono font-bold text-white">
                              R$ {prod.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* MOBILE FILTERS DRAWER / OVERLAY */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-black z-50 md:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed bottom-0 left-0 right-0 h-[80vh] bg-[#0f0f0f] border-t border-white/10 rounded-t-3xl p-6 z-50 overflow-y-auto md:hidden space-y-6"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <h3 className="font-display font-bold text-lg">Filtrar Produtos</h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <Check size={24} />
                </button>
              </div>

              {/* Categorias */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-300">CATEGORIAS</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => { setActiveCategory(null); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      activeCategory === null ? 'bg-gold-500 text-black' : 'bg-white/5 border border-white/5'
                    }`}
                  >
                    Todas
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { setActiveCategory(cat.id); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        activeCategory === cat.id ? 'bg-gold-500 text-black' : 'bg-white/5 border border-white/5'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Promoções */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-300">OPÇÕES</p>
                <button
                  onClick={() => setShowPromoOnly(!showPromoOnly)}
                  className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white"
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                    showPromoOnly ? 'bg-gold-500 border-gold-500 text-black' : 'border-white/20'
                  }`}>
                    {showPromoOnly && <Check size={10} />}
                  </div>
                  <span>Apenas Promoções</span>
                </button>
              </div>

              {/* Preço */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-300">PREÇO MÁXIMO</p>
                <input
                  type="range"
                  min="50"
                  max="800"
                  step="10"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-gold-500"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>R$ 50,00</span>
                  <span className="text-gold-400 font-bold">R$ {priceRange.toFixed(2)}</span>
                </div>
              </div>

              {/* Tamanhos */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-300 font-mono">TAMANHOS</p>
                <div className="flex flex-wrap gap-1.5">
                  {[...clothesSizes, ...shoeSizes].map((sz) => {
                    const isSel = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        onClick={() => handleSizeToggle(sz)}
                        className={`w-9 h-9 text-xs font-mono font-bold rounded-lg border ${
                          isSel ? 'bg-gold-500 border-gold-500 text-black' : 'bg-white/2 border-white/5'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-6">
                <button
                  onClick={() => { resetFilters(); setShowMobileFilters(false); }}
                  className="w-full py-3 bg-white/2 border border-white/5 hover:bg-white/5 rounded-xl text-xs font-bold"
                >
                  Limpar Todos
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full py-3 bg-gold-500 text-black hover:bg-gold-400 rounded-xl text-xs font-bold"
                >
                  Aplicar Filtros
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Quick View Modal container */}
      {quickViewProduct && (
        <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}

    </div>
  );
};
