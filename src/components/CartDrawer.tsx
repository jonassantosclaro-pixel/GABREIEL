import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { cart, updateCartQuantity, removeFromCart, setView } = useApp();

  const subtotal = cart.reduce((acc, item) => {
    const price = item.product.promoPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  const handleCheckout = () => {
    onClose();
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#0f0f0f] border-l border-white/5 shadow-2xl z-50 flex flex-col font-sans"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-gold-400" />
                <h3 className="font-display font-black text-white text-lg uppercase tracking-wider">Seu Carrinho</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 border border-white/10 bg-white/5 text-gray-400">
                  {cart.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-white/2 border border-white/10 flex items-center justify-center text-gray-600">
                    <ShoppingBag size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white uppercase tracking-wider">Seu carrinho está vazio</p>
                    <p className="text-xs text-gray-500 max-w-[240px] mx-auto mt-2 font-light">
                      Adicione algumas peças incríveis do nosso catálogo para começar.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      setView('shop');
                    }}
                    className="text-xs font-display font-black tracking-widest text-black bg-gold-400 hover:bg-white transition-all duration-300 px-6 py-3.5 rounded-none"
                  >
                    IR PARA LOJA
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const currentPrice = item.product.promoPrice || item.product.price;
                  return (
                    <motion.div
                      layout
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-4 p-3 bg-white/2 border border-white/10 rounded-none hover:border-gold-400/40 transition-colors group relative"
                    >
                      {/* Product Thumbnail */}
                      <div className="w-20 h-20 rounded-none overflow-hidden shrink-0 border border-white/10 bg-neutral-900">
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Product details */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-semibold text-white line-clamp-1 uppercase">
                            {item.product.name}
                          </h4>
                          <p className="text-[10px] text-gray-500 mt-1 font-mono">
                            Tamanho: <span className="text-gold-400 font-bold">{item.size}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          {/* Increment / Decrement */}
                          <div className="flex items-center border border-white/10 rounded-none bg-black/40 overflow-hidden">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.size, item.quantity - 1)}
                              className="p-1 text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-2.5 text-xs text-white font-mono">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.size, item.quantity + 1)}
                              className="p-1 text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          {/* Price details */}
                          <span className="text-xs font-mono font-bold text-white">
                            R$ {(currentPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Remove item button */}
                      <button
                        onClick={() => removeFromCart(item.product.id, item.size)}
                        className="absolute top-2 right-2 p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-none opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Remover item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="p-6 bg-black/40 border-t border-white/10 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 uppercase font-mono tracking-widest text-[11px]">Subtotal</span>
                  <span className="font-mono font-bold text-lg text-white">
                    R$ {subtotal.toFixed(2)}
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                  Frete e prazos são calculados diretamente na próxima etapa (Checkout) informando o seu CEP.
                </p>
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 bg-gold-400 hover:bg-white text-black font-display font-black text-xs tracking-widest rounded-none flex items-center justify-center gap-2 group transition-all duration-300 shadow-xl cursor-pointer"
                  id="btn-cart-checkout"
                >
                  FINALIZAR COMPRA
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            )}

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
