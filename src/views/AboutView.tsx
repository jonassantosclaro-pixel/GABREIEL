import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowRight, Star, ShieldCheck, Award, Heart } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { setView } = useApp();

  return (
    <div className="font-sans text-white min-h-screen py-16 bg-[#050505]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Banner */}
        <div className="text-center space-y-3">
          <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">Nossa Essência</p>
          <h1 className="text-3xl sm:text-4xl font-display font-black uppercase text-white">CONCEITO GABRIELL</h1>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Fundada com a proposta de redefinir o streetwear brasileiro, unindo modelagem oversized perfeita com tecidos encorpados de luxo.
          </p>
        </div>

        {/* Narrative layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="rounded-none overflow-hidden aspect-[4/5] border border-white/10 bg-neutral-900 shadow-xl">
            <img 
              src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=500" 
              alt="Gabriell Concept Studio" 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-6 text-xs text-gray-400 leading-relaxed font-light">
            <h3 className="text-lg font-display font-black text-white uppercase tracking-wider">O Começo de Tudo</h3>
            <p>
              Nascida no coração das tendências urbanas do Brasil, a <strong>Gabriell Concept</strong> (inspirada no lifestyle urbano do Instagram @gabriell_concept) surgiu da insatisfação com as modelagens de streetwear disponíveis no mercado nacional. 
            </p>
            <p>
              Acreditamos que o corte e a estrutura da peça dizem muito mais do que estampas chamativas. Por isso, nossa assinatura é o minimalismo de alto nível, utilizando algodão egípcio de alta gramatura (300 a 420 GSM) e golas grossas caneladas de 3cm que não laceiam.
            </p>
            <p>
              Cada drop é planejado sob demanda com estoques exclusivos, garantindo que você tenha uma peça diferenciada com acabamentos de alfaiataria na cena urbana.
            </p>

            <button
              onClick={() => {
                setView('shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-6 py-4 bg-gold-400 hover:bg-white text-black font-display font-black text-[11px] tracking-widest rounded-none transition-all flex items-center gap-2 group cursor-pointer"
            >
              EXPLORAR PRODUTOS
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Brand Pillars */}
        <div className="pt-12 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-6 bg-[#0a0a0a]/50 border border-white/10 rounded-none space-y-3">
            <div className="w-10 h-10 rounded-none bg-gold-950/20 border border-gold-400/20 text-gold-400 flex items-center justify-center mx-auto">
              <Award size={18} />
            </div>
            <h4 className="text-white font-black text-xs uppercase font-display tracking-wider">Algodão Premium</h4>
            <p className="text-[10px] text-gray-500 font-light">
              Fibras longas selecionadas e algodão egípcio legítimo com toque aveludado e caimento pesado de verdade.
            </p>
          </div>

          <div className="p-6 bg-[#0a0a0a]/50 border border-white/10 rounded-none space-y-3">
            <div className="w-10 h-10 rounded-none bg-gold-950/20 border border-gold-400/20 text-gold-400 flex items-center justify-center mx-auto">
              <ShieldCheck size={18} />
            </div>
            <h4 className="text-white font-black text-xs uppercase font-display tracking-wider">Corte Exclusivo</h4>
            <p className="text-[10px] text-gray-500 font-light">
              Modelagens Boxy e Oversized desenvolvidas do zero para estruturar perfeitamente no corpo sem perder o conforto.
            </p>
          </div>

          <div className="p-6 bg-[#0a0a0a]/50 border border-white/10 rounded-none space-y-3">
            <div className="w-10 h-10 rounded-none bg-gold-950/20 border border-gold-400/20 text-gold-400 flex items-center justify-center mx-auto">
              <Heart size={18} />
            </div>
            <h4 className="text-white font-black text-xs uppercase font-display tracking-wider">Sustentabilidade</h4>
            <p className="text-[10px] text-gray-500 font-light">
              Processos ecológicos de lavanderia e estonagem, gerando baixo desperdício e impacto ambiental responsável.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
