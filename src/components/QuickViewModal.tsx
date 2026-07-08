import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { X, ShoppingBag, Info, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart, setView, setSelectedProductId } = useApp();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const currentPrice = product.promoPrice || product.price;
  const isPromo = !!product.promoPrice;
  const availableSizes = Object.entries(product.sizes).filter(([_, qty]) => (qty as number) > 0);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Por favor, selecione um tamanho disponível.');
      return;
    }
    addToCart(product, selectedSize, quantity);
    onClose();
  };

  const handleGoToDetails = () => {
    setSelectedProductId(product.id);
    setView('product-detail');
    onClose();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black"
        />

        {/* Modal Panel */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-4xl bg-[#0e0e0e] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50 flex flex-col md:flex-row max-h-[90vh] md:max-h-none font-sans overflow-y-auto md:overflow-visible"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-white/10 text-gray-400 hover:text-white rounded-full transition-colors border border-white/5"
            id="btn-quick-close"
          >
            <X size={18} />
          </button>

          {/* Left Column: Image Gallery */}
          <div className="w-full md:w-1/2 p-6 flex flex-col gap-4 border-b md:border-b-0 md:border-r border-white/5 bg-neutral-950/40">
            {/* Primary Display */}
            <div className="w-full aspect-square rounded-xl overflow-hidden border border-white/5 bg-black relative">
              <img
                src={product.images[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {isPromo && (
                <span className="absolute top-3 left-3 bg-gold-500 text-black font-display font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full shadow">
                  PROMOÇÃO
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border shrink-0 transition-all ${
                      activeImageIndex === i ? 'border-gold-400 scale-95' : 'border-white/5 opacity-50'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Information & Controls */}
          <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-semibold">
                  GABRIELL CONCEPT STORE
                </p>
                <h3 className="text-xl font-display font-extrabold text-white mt-1 leading-snug">
                  {product.name}
                </h3>
              </div>

              {/* Price Details */}
              <div className="flex items-baseline gap-3">
                {isPromo ? (
                  <>
                    <span className="text-lg font-mono font-bold text-white">
                      R$ {product.promoPrice?.toFixed(2)}
                    </span>
                    <span className="text-sm font-mono text-gray-500 line-through">
                      R$ {product.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-mono font-bold text-white">
                    R$ {product.price.toFixed(2)}
                  </span>
                )}
                <span className="text-[10px] text-gray-400 font-sans">
                  ou 3x de R$ {(currentPrice / 3).toFixed(2)} sem juros
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed line-clamp-4">
                {product.description}
              </p>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-gray-300">Escolha o Tamanho:</span>
                  {selectedSize && (
                    <span className="text-gray-500">
                      Estoque: <strong className="text-gold-400 font-mono">{product.sizes[selectedSize]} unidades</strong>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.length === 0 ? (
                    <span className="text-xs text-red-400 font-medium">Produto Esgotado</span>
                  ) : (
                    availableSizes.map(([size, stock]) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[40px] h-10 px-2.5 rounded-lg border text-xs font-mono font-bold transition-all flex items-center justify-center cursor-pointer ${
                          selectedSize === size
                            ? 'bg-gold-500 text-black border-gold-500'
                            : 'bg-white/2 border-white/10 hover:border-white/20 text-white'
                        }`}
                      >
                        {size}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 mt-6">
              {availableSizes.length > 0 && (
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                  className={`w-full py-3 rounded-xl font-display font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-all ${
                    selectedSize
                      ? 'bg-gold-500 hover:bg-gold-400 text-black cursor-pointer'
                      : 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed'
                  }`}
                  id="btn-quick-add-cart"
                >
                  <ShoppingBag size={14} /> ADICIONAR AO CARRINHO
                </button>
              )}

              <button
                onClick={handleGoToDetails}
                className="w-full py-3 bg-white/2 border border-white/10 hover:border-white/20 hover:bg-white/5 text-white rounded-xl font-display font-semibold text-xs tracking-wider transition-all flex items-center justify-center gap-1"
                id="btn-quick-details"
              >
                <Info size={14} /> VER DETALHES COMPLETOS
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[9px] text-gray-600 uppercase font-mono mt-2">
                <ShieldCheck size={12} className="text-gold-500" />
                <span>Garantia de Autenticidade Gabriell Concept</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
