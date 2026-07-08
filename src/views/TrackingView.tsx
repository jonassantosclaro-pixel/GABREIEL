import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Order } from '../types';
import { Search, MapPin, Truck, CheckCircle2, ShieldCheck, HelpCircle, Package, ArrowRight, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const TrackingView: React.FC = () => {
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const docRef = doc(db, 'orders', orderId.trim().toUpperCase());
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setOrder(docSnap.data() as Order);
      } else {
        setOrder(null);
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao buscar código de rastreio.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine active step based on status
  const getStatusStep = (status: string) => {
    switch (status) {
      case 'Pendente': return 0;
      case 'Pago': return 1;
      case 'Enviado': return 2;
      case 'Entregue': return 3;
      default: return 0;
    }
  };

  const steps = [
    { title: 'Aprovando Pagamento', description: 'Seu pedido está aguardando a confirmação do Pix ou Cartão.' },
    { title: 'Preparando Envio', description: 'Nossa equipe está embalando as suas peças com todo carinho.' },
    { title: 'Em Transporte', description: 'Seu pedido foi postado nos Correios. Código de envio a caminho.' },
    { title: 'Entregue', description: 'Sua encomenda foi entregue com sucesso! Aproveite seus looks.' }
  ];

  return (
    <div className="font-sans text-white min-h-screen py-10 bg-[#050505]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header Title */}
        <div className="text-center space-y-2">
          <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">Rastreio em Tempo Real</p>
          <h1 className="text-3xl font-display font-black uppercase text-white">RASTREAR PEDIDO</h1>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Insira o código de 8 dígitos enviado para o seu e-mail ou WhatsApp após a finalização da sua compra.
          </p>
        </div>

        {/* Search Bar Form */}
        <form onSubmit={handleTrack} className="flex gap-2 p-1.5 border border-white/10 rounded-none bg-neutral-950 max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Ex: GC-ORD-485392"
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="flex-1 bg-transparent text-xs text-white font-mono px-4 py-3.5 focus:outline-none placeholder-gray-600 uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 bg-gold-400 hover:bg-white text-black font-display font-black text-xs tracking-widest rounded-none transition-all duration-300 cursor-pointer flex items-center gap-1 shrink-0"
            id="btn-track-submit"
          >
            {loading ? 'BUSCANDO...' : (
              <>
                <Search size={14} /> BUSCAR
              </>
            )}
          </button>
        </form>

        {/* RESULTS SECTION */}
        <AnimatePresence mode="wait">
          {searched && !loading && (
            order ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                
                {/* 1. Status Progress Stepper */}
                {order.status === 'Cancelado' ? (
                  <div className="p-5 bg-red-950/20 border border-red-500/20 rounded-none text-center space-y-2">
                    <AlertTriangle className="text-red-500 mx-auto" size={28} />
                    <h3 className="font-bold text-white text-sm uppercase">Pedido Cancelado</h3>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto font-light">
                      Infelizmente, este pedido foi cancelado administrativamente. Entre em contato com o suporte para reativá-lo.
                    </p>
                  </div>
                ) : (
                  <div className="p-8 bg-[#0a0a0a] border border-white/10 rounded-none space-y-8">
                    <h3 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-3">
                      Status do Pedido: <span className="text-gold-400">{order.status}</span>
                    </h3>

                    {/* Progress visual steps */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                      {steps.map((st, i) => {
                        const currentActiveStep = getStatusStep(order.status);
                        const isDone = i <= currentActiveStep;
                        const isCurrent = i === currentActiveStep;
                        
                        return (
                          <div key={i} className="space-y-2 relative text-left">
                            <div className="flex items-center gap-2">
                              {/* Icon bullet */}
                              <div className={`w-7 h-7 rounded-none flex items-center justify-center font-mono text-[10px] font-bold border transition-all ${
                                isDone 
                                  ? 'bg-gold-400 border-gold-400 text-black shadow-md' 
                                  : 'bg-neutral-900 border-white/10 text-gray-600'
                              }`}>
                                {isDone ? '✓' : i + 1}
                              </div>
                              <span className={`text-[11px] font-bold uppercase ${
                                isCurrent ? 'text-gold-400' : isDone ? 'text-white' : 'text-gray-600'
                              }`}>
                                {st.title}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 leading-relaxed pl-9 font-light">
                              {st.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Order summary columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Shipping address info */}
                  <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-none space-y-3 md:col-span-2">
                    <h4 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-2">
                      Endereço de Entrega
                    </h4>
                    <div className="space-y-3 text-xs text-gray-400 font-light">
                      <div className="flex items-start gap-2">
                        <MapPin size={15} className="text-gold-400 mt-0.5" />
                        <div>
                          <p className="text-white font-semibold">{order.customerName}</p>
                          <p className="mt-0.5">{order.address}</p>
                          <p>{order.neighborhood} - {order.city}/{order.state}</p>
                          <p className="font-mono">CEP: {order.cep}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                        <Truck size={15} className="text-gold-400" />
                        <span>Forma de Envio: <strong>{order.shippingType} (PAC/SEDEX)</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Summary value panel */}
                  <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-none space-y-3 text-left">
                    <h4 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-2">
                      Resumo do Pedido
                    </h4>
                    <div className="space-y-2 text-xs">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between items-center gap-2 text-gray-400 text-[11px] font-light">
                          <span className="truncate">{it.name} (Tam: {it.size}) x{it.quantity}</span>
                          <span className="font-mono font-bold shrink-0 text-white">R$ {(it.price * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="border-t border-white/10 pt-2 mt-2 space-y-1 text-gray-500 font-light">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span className="font-mono text-white">R$ {order.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Frete:</span>
                          <span className="font-mono text-white">R$ {order.shippingValue.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gold-400 font-bold pt-1 border-t border-white/10 text-[13px]">
                          <span>Total:</span>
                          <span className="font-mono">R$ {order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* 3. Help badge support footer */}
                <div className="p-5 bg-gold-950/10 border border-gold-500/10 rounded-2xl flex items-center justify-between flex-wrap gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <HelpCircle size={18} className="text-gold-400" />
                    <span>Dúvidas sobre o envio, prazos ou código dos Correios? Fale conosco!</span>
                  </div>
                  <a
                    href={`https://wa.me/5511999998888?text=Olá! Gostaria de suporte sobre o pedido ${order.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-black font-semibold rounded-lg transition-colors"
                  >
                    Suporte WhatsApp
                  </a>
                </div>

              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="p-8 bg-neutral-950/40 border border-dashed border-white/10 rounded-3xl text-center space-y-3"
              >
                <Package className="text-gray-600 mx-auto" size={24} />
                <h3 className="font-bold text-white text-sm uppercase">Código Não Localizado</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Certifique-se de ter digitado o código exatamente como enviado (incluindo o prefixo "GC-ORD-", ex: <span className="font-mono font-bold text-gold-400">GC-ORD-123456</span>).
                </p>
              </motion.div>
            )
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
