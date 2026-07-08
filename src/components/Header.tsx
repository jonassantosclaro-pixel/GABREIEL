import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Search, Menu, X, ShieldAlert, LogOut, PackageOpen, Info, Phone, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCart }) => {
  const { currentView, setView, cart, adminUser, logoutAdmin, categories, setActiveCategory } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleNav = (viewName: string, categoryId: string | null = null) => {
    setActiveCategory(categoryId);
    setView(viewName);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      handleNav('shop');
      // Search logic is handled dynamically in ShopView
      (window as any).shopSearchQuery = searchTerm;
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-400 hover:text-white p-2"
              id="btn-mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-1 md:flex-initial flex justify-center md:justify-start items-center">
            <button
              onClick={() => handleNav('home')}
              className="text-2xl font-black tracking-tighter uppercase italic text-white flex items-center gap-1 cursor-pointer group"
              id="btn-logo"
            >
              GABRIELL<span className="text-gold-400 group-hover:text-white transition-colors">CONCEPT</span>
            </button>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex space-x-8 items-center">
            <button
              onClick={() => handleNav('home')}
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors ${
                currentView === 'home' ? 'text-gold-400' : 'text-gray-300 hover:text-gold-400'
              }`}
            >
              Início
            </button>
            
            {/* Shop dropdown-like navigation */}
            <button
              onClick={() => handleNav('shop')}
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors ${
                currentView === 'shop' ? 'text-gold-400' : 'text-gray-300 hover:text-gold-400'
              }`}
            >
              Loja
            </button>

            {categories.slice(0, 3).map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleNav('shop', cat.id)}
                className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-400 hover:text-gold-400 transition-colors"
              >
                {cat.name.split(' ')[0]} {/* Simple label */}
              </button>
            ))}

            <button
              onClick={() => handleNav('about')}
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors ${
                currentView === 'about' ? 'text-gold-400' : 'text-gray-300 hover:text-gold-400'
              }`}
            >
              A Loja
            </button>

            <button
              onClick={() => handleNav('tracking')}
              className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors ${
                currentView === 'tracking' ? 'text-gold-400' : 'text-gray-300 hover:text-gold-400'
              }`}
            >
              Rastreio
            </button>
          </nav>

          {/* Secondary Icons (Search, Cart, Admin) */}
          <div className="flex items-center space-x-4">
            


            {/* Search Trigger */}
            <div className="relative">
              <AnimatePresence>
                {searchOpen && (
                  <motion.form
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    onSubmit={handleSearchSubmit}
                    className="absolute right-10 top-1/2 -translate-y-1/2 flex items-center bg-black/90 border border-white/10 rounded-full overflow-hidden"
                  >
                    <input
                      type="text"
                      placeholder="Buscar produto..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-transparent px-4 py-1.5 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                  </motion.form>
                )}
              </AnimatePresence>
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-gray-400 hover:text-white p-2 transition-colors cursor-pointer"
                id="btn-search-toggle"
              >
                <Search size={20} />
              </button>
            </div>

            {/* Cart Icon with badge */}
            <button
              onClick={onOpenCart}
              className="text-gray-400 hover:text-white p-2 relative transition-colors cursor-pointer group"
              id="btn-cart-open"
            >
              <ShoppingBag size={21} className="group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-black font-sans text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Admin status button */}
            {adminUser ? (
              <div className="flex items-center gap-2 border border-gold-500/20 bg-gold-950/20 px-3 py-1.5 rounded-full">
                <button
                  onClick={() => handleNav('admin-dashboard')}
                  className="text-xs text-gold-400 font-mono tracking-wider flex items-center gap-1 hover:text-gold-300"
                >
                  <Store size={14} /> ADMIN
                </button>
                <button
                  onClick={async () => {
                    await logoutAdmin();
                    handleNav('home');
                  }}
                  className="text-gray-400 hover:text-red-400 p-0.5 transition-colors"
                  title="Sair do painel"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNav('admin-login')}
                className="text-xs text-gray-500 hover:text-white transition-colors border border-white/5 bg-white/2 px-2.5 py-1.5 rounded-full flex items-center gap-1"
                title="Acesso Administrativo"
                id="btn-admin-login"
              >
                <ShieldAlert size={13} />
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel border-t border-white/5 overflow-hidden"
          >
            <div className="px-4 pt-3 pb-6 space-y-2 flex flex-col">
              <button
                onClick={() => handleNav('home')}
                className={`py-2 px-3 rounded-md text-left text-sm tracking-wider font-medium ${
                  currentView === 'home' ? 'bg-gold-500/10 text-gold-400' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                Início
              </button>
              <button
                onClick={() => handleNav('shop')}
                className={`py-2 px-3 rounded-md text-left text-sm tracking-wider font-medium ${
                  currentView === 'shop' ? 'bg-gold-500/10 text-gold-400' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                Todos Produtos
              </button>
              
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleNav('shop', cat.id)}
                  className="py-2 px-6 rounded-md text-left text-xs tracking-wider font-light text-gray-400 hover:bg-white/5"
                >
                  — {cat.name}
                </button>
              ))}

              <button
                onClick={() => handleNav('about')}
                className={`py-2 px-3 rounded-md text-left text-sm tracking-wider font-medium ${
                  currentView === 'about' ? 'bg-gold-500/10 text-gold-400' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                A Loja (Sobre)
              </button>
              <button
                onClick={() => handleNav('tracking')}
                className={`py-2 px-3 rounded-md text-left text-sm tracking-wider font-medium ${
                  currentView === 'tracking' ? 'bg-gold-500/10 text-gold-400' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                Rastrear Pedido
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
