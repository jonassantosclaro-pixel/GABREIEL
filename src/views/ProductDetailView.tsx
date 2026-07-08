import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { ShoppingBag, Star, ShieldCheck, RefreshCw, Truck, ArrowLeft, Plus, Minus, ThumbsUp, Sparkles, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';

export const ProductDetailView: React.FC = () => {
  const { products, selectedProductId, addToCart, setView } = useApp();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Load product details
  useEffect(() => {
    if (selectedProductId) {
      const found = products.find((p) => p.id === selectedProductId);
      if (found) {
        setProduct(found);
        setActiveImageIndex(0);
        setSelectedSize('');
        setQuantity(1);
        
        // Initial mock reviews specific to this product
        setReviewsList([
          { name: 'Lucas Santana', text: 'Material extremamente pesado e confortável. Ideal para o inverno. Recomendo escolher o tamanho usual.', rating: 5, date: '04/07/2026', likes: 12 },
          { name: 'Rodrigo Alencar', text: 'Superou minhas expectativas. A entrega foi muito rápida para o RJ. Gola grossa canelada impecável.', rating: 5, date: '28/06/2026', likes: 7 },
        ]);
      }
    }
  }, [selectedProductId, products]);

  if (!product) {
    return (
      <div className="h-screen flex items-center justify-center text-center">
        <div>
          <p className="text-gray-400 text-sm">Produto não encontrado.</p>
          <button onClick={() => setView('shop')} className="text-xs text-gold-400 mt-2 hover:underline">
            Voltar para a Loja
          </button>
        </div>
      </div>
    );
  }

  const currentPrice = product.promoPrice || product.price;
  const isPromo = !!product.promoPrice;
  const availableSizes = Object.entries(product.sizes).filter(([_, qty]) => (qty as number) > 0);

  // "Compre junto" bundle suggestion: find another product in catalog
  const bundleProduct = products.find((p) => p.id !== product.id && p.status === 'active');
  const bundleDiscountedPrice = bundleProduct 
    ? (bundleProduct.promoPrice || bundleProduct.price) * 0.85 // 15% discount for bundle
    : 0;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Por favor, selecione um tamanho disponível.');
      return;
    }
    addToCart(product, selectedSize, quantity);
    alert('Produto adicionado ao carrinho com sucesso!');
  };

  const handleAddBundleToCart = () => {
    if (!selectedSize) {
      alert('Por favor, selecione o tamanho do produto principal primeiro.');
      return;
    }
    if (!bundleProduct) return;

    // Add main product
    addToCart(product, selectedSize, 1);

    // Add bundle product (select first available size or Single size)
    const bundleSizes = Object.entries(bundleProduct.sizes).filter(([_, q]) => (q as number) > 0);
    const firstBundleSize = bundleSizes[0] ? bundleSizes[0][0] : 'M';
    
    // Add bundle product with its bundle price
    const modifiedBundleProduct = {
      ...bundleProduct,
      price: bundleDiscountedPrice,
      promoPrice: undefined
    };
    addToCart(modifiedBundleProduct, firstBundleSize, 1);

    alert('Combo Compre Junto adicionado ao carrinho com 15% de desconto no segundo item!');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewText.trim()) return;

    const newRev = {
      name: newReviewName,
      text: newReviewText,
      rating: newReviewRating,
      date: 'Hoje',
      likes: 0
    };

    setReviewsList([newRev, ...reviewsList]);
    setNewReviewName('');
    setNewReviewText('');
    setNewReviewRating(5);
  };

  return (
    <div className="font-sans text-white min-h-screen py-10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back navigation */}
        <button
          onClick={() => setView('shop')}
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft size={14} /> VOLTAR PARA O CATÁLOGO
        </button>

        {/* Product core columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          
          {/* LEFT: IMAGE COLUMN */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden border border-white/5 bg-neutral-950 relative">
              <img
                src={product.images[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {isPromo && (
                <span className="absolute top-4 left-4 bg-red-500 text-white font-display font-bold text-[10px] tracking-widest px-3 py-1 rounded-full uppercase">
                  OFERTA ATIVA
                </span>
              )}
            </div>

            {/* Thumbnail Carousel */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`w-18 h-18 rounded-none overflow-hidden border shrink-0 transition-all ${
                      activeImageIndex === i ? 'border-gold-400 scale-95 shadow-md' : 'border-white/10 opacity-50'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: DETAILS COLUMN */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-gold-400 tracking-widest uppercase font-bold">GABRIELL PREMIUM DROP</p>
              <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white leading-tight">
                {product.name}
              </h1>

              {/* Rating stars & review trigger link */}
              <div className="flex items-center gap-4">
                <div className="flex text-gold-400 gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <span className="text-xs text-gray-500 font-mono">
                  {reviewsList.length} avaliações de compradores
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-4 py-2 border-t border-b border-white/10">
                {isPromo ? (
                  <>
                    <span className="text-2xl font-mono font-bold text-white">
                      R$ {product.promoPrice?.toFixed(2)}
                    </span>
                    <span className="text-sm font-mono text-gray-500 line-through">
                      R$ {product.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-2xl font-mono font-bold text-white">
                    R$ {product.price.toFixed(2)}
                  </span>
                )}
                <span className="text-xs text-gray-400 font-sans">
                  ou 3x de R$ {(currentPrice / 3).toFixed(2)} sem juros no cartão
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                {product.description}
              </p>

              {/* Sizing selection */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-gray-200">Selecione o Tamanho:</span>
                  {selectedSize && (
                    <span className="text-[10px] font-mono text-gold-400">
                      Disponível em estoque: <strong>{product.sizes[selectedSize]} unidades</strong>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.length === 0 ? (
                    <span className="text-xs text-red-400 font-bold uppercase">Produto Esgotado</span>
                  ) : (
                    availableSizes.map(([size, stock]) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[45px] h-11 px-4 rounded-none border text-xs font-mono font-bold transition-all flex items-center justify-center cursor-pointer ${
                          selectedSize === size
                            ? 'bg-gold-400 text-black border-gold-400 shadow-md'
                            : 'bg-white/2 border-white/10 hover:border-white/25 text-white'
                        }`}
                      >
                        {size}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Quantity Incrementor */}
              {availableSizes.length > 0 && (
                <div className="flex items-center gap-4 pt-2">
                  <span className="text-xs text-gray-300">Quantidade:</span>
                  <div className="flex items-center border border-white/15 rounded-none bg-neutral-950 overflow-hidden">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-4 text-xs text-white font-mono font-bold">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Core checkout addition controls */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              {availableSizes.length > 0 ? (
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                  className={`w-full py-4 rounded-none font-display font-black text-xs tracking-widest flex items-center justify-center gap-2 transition-all duration-300 ${
                    selectedSize
                      ? 'bg-gold-400 hover:bg-white text-black cursor-pointer shadow-lg shadow-gold-500/10'
                      : 'bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed'
                  }`}
                  id="btn-detail-add-cart"
                >
                  <ShoppingBag size={15} /> ADICIONAR AO CARRINHO
                </button>
              ) : (
                <button
                  disabled
                  className="w-full py-4 bg-white/2 text-gray-500 border border-white/10 rounded-none font-display font-bold text-xs tracking-widest cursor-not-allowed"
                >
                  PRODUTO INDISPONÍVEL
                </button>
              )}

              {/* Safe purchase assurances */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] text-gray-500 uppercase font-mono">
                <div className="flex flex-col items-center text-center p-2 rounded-none bg-white/2 border border-white/10">
                  <Truck size={14} className="text-gold-400 mb-1" />
                  <span>Envio Imediato</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-none bg-white/2 border border-white/10">
                  <RefreshCw size={14} className="text-gold-400 mb-1" />
                  <span>Troca 7 dias</span>
                </div>
                <div className="flex flex-col items-center text-center p-2 rounded-none bg-white/2 border border-white/10">
                  <ShieldCheck size={14} className="text-gold-400 mb-1" />
                  <span>Compra Segura</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* "COMPRE JUNTO" BUNDLE RECOMMENDATION */}
        {bundleProduct && (
          <section className="p-8 rounded-3xl bg-neutral-950/60 border border-white/5 mb-16 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 bg-gold-500/10 text-gold-400 text-[10px] font-mono tracking-widest uppercase font-bold rounded-bl-2xl flex items-center gap-1">
              <Sparkles size={11} /> COMBO RECOMENDADO
            </div>
            <h3 className="font-display font-black uppercase text-white mb-6 text-base flex items-center gap-2">
              COMPRE JUNTO E GANHE DESCONTO
            </h3>

            <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
              <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                {/* Product 1 */}
                <div className="flex items-center gap-3 bg-black/40 border border-white/5 p-3 rounded-2xl w-full sm:w-auto">
                  <img src={product.images[0]} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1 max-w-[150px]">{product.name}</h4>
                    <span className="text-xs font-mono font-bold text-gray-400">R$ {currentPrice.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-xl font-bold text-gold-400">+</div>

                {/* Product 2 */}
                <div className="flex items-center gap-3 bg-black/40 border border-white/5 p-3 rounded-2xl w-full sm:w-auto">
                  <img src={bundleProduct.images[0]} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1 max-w-[150px]">{bundleProduct.name}</h4>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-gold-400">R$ {bundleDiscountedPrice.toFixed(2)}</span>
                      <span className="text-[10px] font-mono text-gray-500 line-through">R$ {(bundleProduct.promoPrice || bundleProduct.price).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bundle Checkout */}
              <div className="w-full md:w-auto text-right flex flex-col sm:flex-row items-center gap-4 justify-end">
                <div className="text-center sm:text-right">
                  <p className="text-xs text-gray-500">Leve os 2 itens por:</p>
                  <p className="text-xl font-mono font-extrabold text-white">
                    R$ {(currentPrice + bundleDiscountedPrice).toFixed(2)}
                  </p>
                  <p className="text-[10px] font-semibold text-gold-400 font-mono">Você economiza R$ {((bundleProduct.promoPrice || bundleProduct.price) * 0.15).toFixed(2)}!</p>
                </div>
                <button
                  onClick={handleAddBundleToCart}
                  disabled={!selectedSize}
                  className={`px-6 py-3.5 rounded-xl font-display font-bold text-xs tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                    selectedSize 
                      ? 'bg-white hover:bg-gold-400 text-black shadow-lg hover:text-black'
                      : 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed'
                  }`}
                  id="btn-add-bundle"
                >
                  <ShoppingCart size={14} /> ADICIONAR COMBO AO CARRINHO
                </button>
              </div>
            </div>
          </section>
        )}

        {/* CUSTOM INTEGRATIVE REVIEWS SECTION */}
        <section className="space-y-8 max-w-4xl">
          <div className="border-b border-white/5 pb-4">
            <h3 className="font-display font-black text-lg uppercase">Avaliações de Clientes ({reviewsList.length})</h3>
          </div>

          {/* New Review Form */}
          <form onSubmit={handleAddReview} className="p-6 bg-neutral-950/40 border border-white/5 rounded-2xl space-y-4">
            <h4 className="text-xs font-display font-bold tracking-widest text-white uppercase">Escrever uma Avaliação</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Seu nome completo"
                required
                value={newReviewName}
                onChange={(e) => setNewReviewName(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
              />
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">Nota:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      onClick={() => setNewReviewRating(stars)}
                      className="text-gold-400 hover:scale-110 transition-transform"
                    >
                      <Star size={16} fill={stars <= newReviewRating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <textarea
              placeholder="Fale sobre o tecido, caimento da peça, modelagem oversized e o que achou da Gabriell Concept..."
              required
              rows={3}
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-gold-400"
            />

            <button
              type="submit"
              className="px-6 py-3 bg-gold-500 hover:bg-gold-400 text-black font-display font-bold text-[10px] tracking-wider rounded-xl transition-colors cursor-pointer"
            >
              ENVIAR AVALIAÇÃO
            </button>
          </form>

          {/* List of reviews */}
          <div className="space-y-4">
            {reviewsList.map((rev, i) => (
              <div key={i} className="p-5 bg-white/2 border border-white/5 rounded-2xl flex gap-4 items-start">
                <div className="w-10 h-10 rounded-full bg-gold-950/20 border border-gold-500/20 text-gold-400 flex items-center justify-center font-bold font-display text-sm shrink-0">
                  {rev.name.charAt(0)}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <h5 className="text-xs font-semibold text-white">{rev.name}</h5>
                      <div className="flex text-gold-400 gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, idx) => (
                          <Star key={idx} size={11} fill={idx < rev.rating ? 'currentColor' : 'none'} />
                        ))}
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">{rev.date}</span>
                  </div>
                  
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {rev.text}
                  </p>

                  <button className="flex items-center gap-1.5 text-[10px] text-gray-500 hover:text-white transition-colors">
                    <ThumbsUp size={11} /> Útil ({rev.likes})
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};
