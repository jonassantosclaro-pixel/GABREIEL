import React from 'react';
import { useApp } from '../context/AppContext';
import { Instagram, Facebook, MapPin, Phone, Mail, ShieldCheck, RefreshCw, Truck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setView, settings } = useApp();

  const handleNav = (viewName: string) => {
    setView(viewName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappLink = settings?.whatsapp 
    ? `https://wa.me/${settings.whatsapp}` 
    : 'https://wa.me/5511999998888';

  const instagramLink = settings?.instagram 
    ? `https://instagram.com/${settings.instagram}` 
    : 'https://instagram.com/gabriell_concept';

  return (
    <footer className="bg-[#050505] text-gray-400 pt-16 pb-8 border-t border-white/5 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand Column */}
        <div className="space-y-4">
          <button
            onClick={() => handleNav('home')}
            className="text-2xl font-display font-black tracking-widest text-white block text-left"
          >
            <span className="text-gold-400">G</span>ABRIELL <span className="text-gold-400 font-light text-sm">CONCEPT</span>
          </button>
          <p className="text-xs leading-relaxed text-gray-500">
            A Gabriell Concept é a sua marca brasileira definitiva de streetwear de luxo acessível e vestuário premium urbano. Desenvolvemos modelagens exclusivas com os melhores tecidos do mercado.
          </p>
          <div className="flex space-x-3 pt-2">
            <a
              href={instagramLink}
              target="_blank"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-gold-500 hover:text-black transition-all text-white"
            >
              <Instagram size={16} />
            </a>
            <a
              href={`https://facebook.com/${settings?.facebook || 'gabriellconcept'}`}
              target="_blank"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-gold-500 hover:text-black transition-all text-white"
            >
              <Facebook size={16} />
            </a>
          </div>
        </div>

        {/* Categories / Navigation */}
        <div className="space-y-4">
          <h4 className="text-white text-sm font-display font-semibold tracking-wider uppercase">Navegação</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button onClick={() => handleNav('home')} className="hover:text-gold-400 transition-colors">
                Início
              </button>
            </li>
            <li>
              <button onClick={() => handleNav('shop')} className="hover:text-gold-400 transition-colors">
                Ver Coleção Inteira
              </button>
            </li>
            <li>
              <button onClick={() => handleNav('about')} className="hover:text-gold-400 transition-colors">
                A Loja (Conceito)
              </button>
            </li>
            <li>
              <button onClick={() => handleNav('tracking')} className="hover:text-gold-400 transition-colors">
                Rastrear Meu Pedido
              </button>
            </li>
            <li>
              <button onClick={() => handleNav('admin-login')} className="hover:text-gold-400 transition-colors">
                Acesso Interno Admin
              </button>
            </li>
          </ul>
        </div>

        {/* Contact and Details */}
        <div className="space-y-4">
          <h4 className="text-white text-sm font-display font-semibold tracking-wider uppercase">Fale Conosco</h4>
          <ul className="space-y-3 text-xs text-gray-500">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="text-gold-400 shrink-0 mt-0.5" />
              <span>{settings?.address || 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP'}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-gold-400 shrink-0" />
              <span>{settings?.phone || '(11) 99999-8888'}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-gold-400 shrink-0" />
              <span>suporte@gabriellconcept.com.br</span>
            </li>
          </ul>
        </div>

        {/* Trust features */}
        <div className="space-y-4">
          <h4 className="text-white text-sm font-display font-semibold tracking-wider uppercase">Diferenciais GC</h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gold-950/20 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0">
                <Truck size={15} />
              </div>
              <div>
                <p className="font-semibold text-white text-[11px]">Envio Rápido Correios</p>
                <p className="text-[10px] text-gray-600">Frete calculado via PAC e SEDEX</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gold-950/20 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0">
                <RefreshCw size={15} />
              </div>
              <div>
                <p className="font-semibold text-white text-[11px]">Troca Fácil 7 Dias</p>
                <p className="text-[10px] text-gray-600">Primeira troca por nossa conta</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gold-950/20 border border-gold-500/20 flex items-center justify-center text-gold-400 shrink-0">
                <ShieldCheck size={15} />
              </div>
              <div>
                <p className="font-semibold text-white text-[11px]">Pagamento 100% Seguro</p>
                <p className="text-[10px] text-gray-600">Checkout criptografado</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Under footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p className="text-[10px] text-gray-600">
          &copy; {new Date().getFullYear()} Gabriell Concept. Todos os direitos reservados. CNPJ: 45.398.204/0001-99
        </p>
        
        {/* Payment badges */}
        <div className="flex items-center space-x-2 text-[10px] text-gray-600 font-mono">
          <span>Pague com:</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white font-bold">PIX</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white">VISA</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white">MASTER</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white">BOLETO</span>
        </div>
      </div>

      {/* Primary Design System Strip Bottom */}
      <div className="mt-12 bg-white py-4 flex flex-col md:flex-row justify-between items-center px-10 text-black gap-4 font-sans border-t border-white/5">
        <div className="flex flex-wrap justify-center gap-8 text-[9px] font-black uppercase tracking-widest">
          <span>Instagram @gabriell_concept</span>
          <span>TikTok @gabriell_concept</span>
          <span>#UrbanElite</span>
        </div>
        <div className="flex flex-wrap justify-center gap-6 text-[9px] font-mono font-bold uppercase tracking-wider">
          <span>ENV: PRODUCTION</span>
          <span>LATENCY: 42ms</span>
          <span>STACK: REACT.FIREBASE.TAILWIND</span>
        </div>
      </div>
    </footer>
  );
};
