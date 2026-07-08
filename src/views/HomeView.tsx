import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Category } from '../types';
import { ArrowRight, ShoppingBag, Eye, Star, Instagram, Flame, Send, Sparkles } from 'lucide-react';
import { QuickViewModal } from '../components/QuickViewModal';
import { motion, AnimatePresence } from 'motion/react';

export const HomeView: React.FC = () => {
  const { products, categories, settings, setView, setSelectedProductId, setActiveCategory, addToCart } = useApp();
  
  // Hero Carousel State
  const [activeBanner, setActiveBanner] = useState(0);
  const banners = settings?.heroBanners || [];

  // Quick View Modal State
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Auto rotate banners every 5s
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  // Derived arrays
  const featuredProducts = products.filter((p) => p.featured && p.status === 'active').slice(0, 4);
  const latestProducts = products.filter((p) => p.status === 'active').slice(0, 4);

  const handleProductClick = (productId: string) => {
    setSelectedProductId(productId);
    setView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    setView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Static reviews
  const reviews = [
    { name: 'Mateus Silva', text: 'Moletom pesado absurdo, qualidade incomparável no Brasil. Gola firme e modelagem oversized de verdade.', rating: 5, date: 'São Paulo - SP' },
    { name: 'Guilherme Santos', text: 'O tênis Astral é muito confortável, couro macio demais e os detalhes dourados chamam muita atenção. Sensacional!', rating: 5, date: 'Rio de Janeiro - RJ' },
    { name: 'Ana Clara', text: 'Comprei a calça cargo para o meu namorado e acabei usando também kkk. Tecido ripstop resistente e veste super bem.', rating: 5, date: 'Belo Horizonte - MG' },
  ];

  // Static Instagram Feed Mock Items (streetwear lifestyle)
  const instagramFeed = [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1483389127117-b6a2102724ae?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=300',
  ];

  return (
    <div className="font-sans text-white bg-[#050505]">
      
      {/* 1. HERO SECTION (Carousel) */}
      <section className="relative h-[85vh] sm:h-[90vh] bg-black overflow-hidden flex items-center">
        {banners.length > 0 && (
          <div className="absolute inset-0 z-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBanner}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 0.65, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${banners[activeBanner].image})` }}
              />
            </AnimatePresence>
            {/* Ambient gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-transparent hidden md:block" />
          </div>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          {/* GC Backdrop Letters */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/5 font-display font-black tracking-tighter uppercase italic pointer-events-none select-none text-[32vw] sm:text-[25vw] leading-none z-0">
            GC
          </div>

          {banners.length > 0 && (
            <div className="max-w-2xl space-y-6 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 text-gold-400 font-mono text-[9px] uppercase tracking-widest"
              >
                <Sparkles size={11} className="animate-pulse" /> LANÇAMENTO EXCLUSIVO GABRIELL
              </motion.div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBanner}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-4"
                >
                  <h1 className="text-4xl sm:text-7xl font-display font-black tracking-tight text-white uppercase leading-none">
                    {banners[activeBanner].title.split(' ').map((word: string, wIdx: number) => (
                      <span key={wIdx} className={wIdx % 2 === 1 ? 'text-gold-400 italic font-black text-outline-gold block sm:inline' : 'block sm:inline'}>
                        {word}{' '}
                      </span>
                    ))}
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-lg font-light tracking-wide">
                    {banners[activeBanner].subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-4 pt-2"
              >
                <button
                  onClick={() => handleCategoryClick(categories[0]?.id || '')}
                  className="px-10 py-5 bg-gold-400 hover:bg-white text-black font-display font-black text-xs tracking-widest rounded-none transition-all duration-300 shadow-xl flex items-center justify-center gap-2 group cursor-pointer"
                >
                  COMPRAR AGORA
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => handleCategoryClick('')}
                  className="px-10 py-5 bg-transparent border border-white/10 hover:border-gold-400 hover:text-gold-400 text-white font-display font-black text-xs tracking-widest rounded-none transition-all duration-300 flex items-center justify-center"
                >
                  VER COLEÇÃO COMPLETA
                </button>
              </motion.div>
            </div>
          )}

          {/* Carousel indicators */}
          {banners.length > 1 && (
            <div className="absolute bottom-10 left-4 sm:left-6 lg:left-8 flex gap-2">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveBanner(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeBanner === i ? 'w-8 bg-gold-400' : 'w-2 bg-white/20'
                  }`}
                  title={`Ir para banner ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. CATEGORIES IN FOCUS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
          <div>
            <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">COLEÇÕES SELECIONADAS</p>
            <h2 className="text-3xl font-display font-black uppercase text-white mt-1">CATEGORIAS</h2>
          </div>
          <button
            onClick={() => handleCategoryClick('')}
            className="text-xs font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1 group"
          >
            VER TODAS <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.slice(0, 4).map((cat, idx) => {
            // High-quality mock covers
            const covers = [
              'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=400', // shirts
              'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=400', // pants
              'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=400', // shoes
              'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=400', // accessories
            ];
            return (
              <motion.div
                whileHover={{ y: -6 }}
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className="relative h-60 rounded-none overflow-hidden group cursor-pointer border border-white/10 bg-[#0a0a0a] hover:border-gold-400/50 transition-colors duration-300"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-500 opacity-60"
                  style={{ backgroundImage: `url(${covers[idx] || covers[0]})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                  <div>
                    <span className="text-[9px] font-mono text-gold-400 tracking-wider">0{idx + 1} / CATEGORIA</span>
                    <h3 className="font-display font-extrabold text-lg text-white mt-0.5 leading-tight uppercase group-hover:text-gold-400 transition-colors">
                      {cat.name}
                    </h3>
                  </div>
                  <div className="w-8 h-8 rounded-none border border-white/15 bg-white/5 group-hover:bg-gold-400 group-hover:text-black flex items-center justify-center text-white transition-all">
                    <ArrowRight size={14} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS (Mais Vendidos) */}
      <section className="py-20 bg-neutral-950/40 border-t border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
            <div>
              <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold flex items-center gap-1">
                <Flame size={12} className="text-red-500 animate-bounce" /> OS FAVORITOS DO INSTAGRAM
              </p>
              <h2 className="text-3xl font-display font-black uppercase text-white mt-1">Destaques</h2>
            </div>
            <button
              onClick={() => handleCategoryClick('')}
              className="text-xs font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1 group"
            >
              VER TODA LOJA <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => {
              const hasPromo = !!prod.promoPrice;
              const displayPrice = hasPromo ? prod.promoPrice : prod.price;
              return (
                <div key={prod.id} className="group flex flex-col justify-between">
                  {/* Card Container */}
                  <div className="relative rounded-none overflow-hidden bg-white/2 border border-white/10 aspect-square cursor-pointer hover:border-gold-400/50 transition-colors duration-300">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      onClick={() => handleProductClick(prod.id)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Floating badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                      {hasPromo && (
                        <span className="bg-red-500 text-white font-display font-bold text-[9px] tracking-widest uppercase px-2.5 py-1 rounded-none shadow">
                          SALE
                        </span>
                      )}
                      {prod.salesCount > 40 && (
                        <span className="bg-gold-400 text-black font-display font-bold text-[9px] tracking-widest uppercase px-2.5 py-1 rounded-none shadow flex items-center gap-0.5">
                          HOT 🔥
                        </span>
                      )}
                    </div>

                    {/* Quick overlay controls */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                        onClick={() => setQuickViewProduct(prod)}
                        className="w-10 h-10 rounded-none bg-white text-black hover:bg-gold-400 hover:text-black transition-all flex items-center justify-center shadow"
                        title="Visualização Rápida"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleProductClick(prod.id)}
                        className="w-10 h-10 rounded-none bg-white text-black hover:bg-gold-400 hover:text-black transition-all flex items-center justify-center shadow"
                        title="Ver Detalhes"
                      >
                        <ShoppingBag size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Product Details */}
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
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. NOVOS LANÇAMENTOS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
          <div>
            <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">LATEST DROP</p>
            <h2 className="text-3xl font-display font-black uppercase text-white mt-1">NOVIDADES</h2>
          </div>
          <button
            onClick={() => handleCategoryClick('')}
            className="text-xs font-semibold text-gold-400 hover:text-gold-300 flex items-center gap-1 group"
          >
            VER NOVIDADES <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestProducts.map((prod) => {
            const hasPromo = !!prod.promoPrice;
            return (
              <div key={prod.id} className="group flex flex-col justify-between">
                <div className="relative rounded-none overflow-hidden bg-white/2 border border-white/10 aspect-square cursor-pointer hover:border-gold-400/50 transition-colors duration-300">
                  <img
                    src={prod.images[0]}
                    alt={prod.name}
                    onClick={() => handleProductClick(prod.id)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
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
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. TESTIMONIALS (Depoimentos) */}
      <section className="py-20 bg-neutral-950/60 border-t border-b border-white/5 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/2 right-1/4 w-96 h-96 bg-gold-400/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 text-center space-y-12 relative z-10">
          <div className="space-y-2">
            <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">FEEDBACK DE CLIENTES REAL</p>
            <h2 className="text-2xl sm:text-3xl font-display font-black uppercase text-white">DEPOIMENTOS</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, i) => (
              <div
                key={i}
                className="p-6 rounded-none bg-white/2 border border-white/10 space-y-4 text-left flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex text-gold-400 gap-0.5">
                    {[...Array(rev.rating)].map((_, idx) => (
                      <Star key={idx} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed italic">
                    "{rev.text}"
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-white mt-4">{rev.name}</p>
                  <p className="text-[9px] font-mono text-gray-600">{rev.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INSTAGRAM INTEGRATED FEED */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">LIFESTYLE & STREETWEAR</p>
          <h2 className="text-3xl font-display font-black uppercase text-white">Siga @gabriell_concept</h2>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Compartilhe o seu look com a tag #GabriellConcept e apareça no nosso feed oficial do Instagram.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {instagramFeed.map((img, idx) => (
            <a
              key={idx}
              href="https://instagram.com/gabriell_concept"
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="relative aspect-square rounded-none overflow-hidden border border-white/10 group bg-neutral-900 hover:border-gold-400/50 transition-colors"
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Instagram size={24} className="text-white hover:text-gold-400 transition-colors" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 7. NEWSLETTER SECTION */}
      <section className="py-20 bg-neutral-950 border-t border-white/5 relative overflow-hidden">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6 relative z-10">
          <div className="w-12 h-12 rounded-full bg-gold-950/20 border border-gold-500/20 text-gold-400 flex items-center justify-center mx-auto">
            <Send size={18} />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-display font-black uppercase text-white">FAÇA PARTE DO CLUBE GC</h3>
            <p className="text-xs text-gray-400">
              Receba drops exclusivos, cupons de desconto semanais e novidades em primeira mão diretamente no seu e-mail.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert('Obrigado! Seu e-mail foi cadastrado no Clube GC com sucesso.');
              (e.target as HTMLFormElement).reset();
            }}
            className="flex gap-2 p-1.5 border border-white/10 rounded-none bg-white/2 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="Digite seu melhor e-mail"
              required
              className="flex-1 bg-transparent text-xs text-white px-4 py-3 focus:outline-none placeholder-gray-600"
            />
            <button
              type="submit"
              className="px-6 bg-gold-400 hover:bg-white text-black font-display font-black text-[10px] tracking-widest rounded-none transition-colors duration-300 cursor-pointer"
            >
              CADASTRAR
            </button>
          </form>
        </div>
      </section>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}

    </div>
  );
};
