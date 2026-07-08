import React from 'react';
import { useApp } from '../context/AppContext';
import { MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export const WhatsAppFloat: React.FC = () => {
  const { settings } = useApp();

  const phone = settings?.whatsapp || '5511999998888';
  const text = 'Olá! Gostaria de tirar algumas dúvidas sobre as peças da Gabriell Concept.';
  const link = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 2, type: 'spring' }}
      className="fixed bottom-6 right-6 z-40"
    >
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        referrerPolicy="no-referrer"
        className="flex items-center gap-2 px-4 py-3 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full shadow-2xl hover:shadow-[0_0_20px_rgba(37,211,102,0.5)] transition-all font-sans font-semibold text-xs tracking-wider group"
        id="btn-whatsapp-float"
      >
        <MessageSquare size={16} className="group-hover:rotate-12 transition-transform" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap">
          Suporte WhatsApp
        </span>
      </a>
    </motion.div>
  );
};
