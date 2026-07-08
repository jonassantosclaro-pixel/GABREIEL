import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppFloat } from './components/WhatsAppFloat';

// Views
import { HomeView } from './views/HomeView';
import { ShopView } from './views/ShopView';
import { ProductDetailView } from './views/ProductDetailView';
import { CheckoutView } from './views/CheckoutView';
import { TrackingView } from './views/TrackingView';
import { AdminView } from './views/AdminView';
import { AboutView } from './views/AboutView';

import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { currentView, loading } = useApp();
  const [cartOpen, setCartOpen] = useState(false);

  // Render view based on state
  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'shop':
        return <ShopView />;
      case 'product-detail':
        return <ProductDetailView />;
      case 'checkout':
        return <CheckoutView />;
      case 'tracking':
        return <TrackingView />;
      case 'about':
        return <AboutView />;
      case 'admin-login':
      case 'admin-dashboard':
        return <AdminView />;
      default:
        return <HomeView />;
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#050505] flex flex-col items-center justify-center gap-4 text-white font-sans">
        <div className="w-10 h-10 border-4 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest animate-pulse">
          Carregando Coleção Gabriell...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col justify-between overflow-x-hidden selection:bg-gold-400 selection:text-black">
      <div>
        {/* Navigation Header */}
        <Header onOpenCart={() => setCartOpen(true)} />

        {/* Dynamic page transition */}
        <AnimatePresence mode="wait">
          <motion.main
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderView()}
          </motion.main>
        </AnimatePresence>
      </div>

      {/* Footer Details */}
      <Footer />

      {/* Slide-out Cart Panel */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* WhatsApp float badge */}
      <WhatsAppFloat />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
