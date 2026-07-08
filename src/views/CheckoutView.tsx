import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../lib/firebase';
import { collection, doc, writeBatch, setDoc } from 'firebase/firestore';
import { ShoppingBag, ArrowLeft, Truck, CreditCard, QrCode, CheckCircle2, Copy, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Correios Dynamic Shipping Rate Calculator
const calculateCorreiosShippingRate = (
  state: string,
  items: { product: any; quantity: number }[],
  type: 'PAC' | 'SEDEX'
) => {
  // Calculate total weight in kg (default 0.4kg per item if not specified)
  const totalWeight = items.reduce((sum, item) => {
    const itemWeight = item.product.weight || 0.4;
    return sum + (itemWeight * item.quantity);
  }, 0);

  let basePAC = 15.90;
  let baseSEDEX = 22.90;
  let weightCost = 1.50; // per kg

  const uf = state.toUpperCase().trim();

  if (uf === 'SP') {
    basePAC = 14.50;
    baseSEDEX = 18.20;
    weightCost = 2.00;
  } else if (['RJ', 'MG', 'ES'].includes(uf)) {
    basePAC = 18.90;
    baseSEDEX = 25.40;
    weightCost = 2.50;
  } else if (['PR', 'SC', 'RS', 'DF', 'GO', 'MS', 'MT'].includes(uf)) {
    basePAC = 22.60;
    baseSEDEX = 31.80;
    weightCost = 3.50;
  } else if (['BA', 'PE', 'CE', 'AL', 'SE', 'PB', 'RN', 'MA', 'PI'].includes(uf)) {
    basePAC = 29.80;
    baseSEDEX = 46.50;
    weightCost = 4.50;
  } else { // North region: AM, PA, AC, RO, RR, AP, TO
    basePAC = 36.40;
    baseSEDEX = 59.90;
    weightCost = 5.50;
  }

  const shippingValue = type === 'PAC' 
    ? basePAC + (totalWeight * weightCost) 
    : baseSEDEX + (totalWeight * weightCost * 1.5);

  return Number(shippingValue.toFixed(2));
};

const calculateCorreiosShippingDays = (state: string, type: 'PAC' | 'SEDEX') => {
  const uf = state.toUpperCase().trim();
  let days = 5;

  if (uf === 'SP') {
    days = type === 'PAC' ? 3 : 1;
  } else if (['RJ', 'MG', 'ES'].includes(uf)) {
    days = type === 'PAC' ? 5 : 2;
  } else if (['PR', 'SC', 'RS', 'DF', 'GO', 'MS', 'MT'].includes(uf)) {
    days = type === 'PAC' ? 6 : 3;
  } else if (['BA', 'PE', 'CE', 'AL', 'SE', 'PB', 'RN', 'MA', 'PI'].includes(uf)) {
    days = type === 'PAC' ? 8 : 4;
  } else { // North region
    days = type === 'PAC' ? 12 : 5;
  }

  return days;
};

export const CheckoutView: React.FC = () => {
  const { cart, clearCart, settings, setView } = useApp();

  // Address & Checkout state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [cep, setCep] = useState('');
  const [address, setAddress] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');

  // Shipping details
  const [shippingType, setShippingType] = useState<'PAC' | 'SEDEX'>('PAC');
  const [shippingValue, setShippingValue] = useState(0);
  const [shippingDays, setShippingDays] = useState(0);
  const [calculatingShipping, setCalculatingShipping] = useState(false);

  const [pacValue, setPacValue] = useState<number>(0);
  const [sedexValue, setSedexValue] = useState<number>(0);
  const [pacDays, setPacDays] = useState<number>(0);
  const [sedexDays, setSedexDays] = useState<number>(0);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Cartão' | 'Boleto'>('Pix');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Flow status
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  const subtotal = cart.reduce((acc, item) => {
    const price = item.product.promoPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  // Handle phone masking
  const handlePhoneChange = (val: string) => {
    const numbers = val.replace(/\D/g, '');
    let masked = '';
    if (numbers.length <= 11) {
      if (numbers.length > 2) {
        masked += `(${numbers.slice(0, 2)}) `;
        if (numbers.length > 7) {
          masked += `${numbers.slice(2, 7)}-${numbers.slice(7)}`;
        } else {
          masked += numbers.slice(2);
        }
      } else {
        masked = numbers;
      }
      setPhone(masked);
    }
  };

  // ViaCEP integration
  const handleCepChange = async (val: string) => {
    const cleanCep = val.replace(/\D/g, '');
    setCep(cleanCep);
    
    if (cleanCep.length === 8) {
      setCalculatingShipping(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setAddress(data.logradouro || '');
          setNeighborhood(data.bairro || '');
          setCity(data.localidade || '');
          setState(data.uf || '');
          
          const pacPrice = calculateCorreiosShippingRate(data.uf || '', cart, 'PAC');
          const sedexPrice = calculateCorreiosShippingRate(data.uf || '', cart, 'SEDEX');
          const pDays = calculateCorreiosShippingDays(data.uf || '', 'PAC');
          const sDays = calculateCorreiosShippingDays(data.uf || '', 'SEDEX');

          setPacValue(pacPrice);
          setSedexValue(sedexPrice);
          setPacDays(pDays);
          setSedexDays(sDays);

          setShippingValue(shippingType === 'PAC' ? pacPrice : sedexPrice);
          setShippingDays(shippingType === 'PAC' ? pDays : sDays);
        } else {
          alert('CEP não encontrado. Por favor, verifique ou preencha o endereço manualmente.');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCalculatingShipping(false);
      }
    }
  };

  // Recalculate freight whenever shippingType, state, or cart changes
  useEffect(() => {
    if (cep.length === 8 && state) {
      const pacPrice = calculateCorreiosShippingRate(state, cart, 'PAC');
      const sedexPrice = calculateCorreiosShippingRate(state, cart, 'SEDEX');
      const pDays = calculateCorreiosShippingDays(state, 'PAC');
      const sDays = calculateCorreiosShippingDays(state, 'SEDEX');

      setPacValue(pacPrice);
      setSedexValue(sedexPrice);
      setPacDays(pDays);
      setSedexDays(sDays);

      setShippingValue(shippingType === 'PAC' ? pacPrice : sedexPrice);
      setShippingDays(shippingType === 'PAC' ? pDays : sDays);
    }
  }, [shippingType, state, cart, cep]);

  // Handle Checkout submission
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!fullName || !phone || !cep || !address || !number || !neighborhood || !city || !state) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (paymentMethod === 'Cartão' && (!cardNumber || !cardHolder || !cardExpiry || !cardCvv)) {
      alert('Por favor, preencha as informações do cartão de crédito.');
      return;
    }

    setCheckingOut(true);

    try {
      const orderId = `GC-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const batch = writeBatch(db);

      // 1. Decrement inventories & validate
      for (const item of cart) {
        const productRef = doc(db, 'products', item.product.id);
        const nextSizes = { ...item.product.sizes };
        const currentStock = nextSizes[item.size] || 0;
        
        if (currentStock < item.quantity) {
          alert(`Desculpe, o item "${item.product.name}" no tamanho ${item.size} possui apenas ${currentStock} unidades em estoque.`);
          setCheckingOut(false);
          return;
        }

        nextSizes[item.size] = currentStock - item.quantity;
        
        batch.update(productRef, {
          sizes: nextSizes,
          salesCount: (item.product.salesCount || 0) + item.quantity
        });
      }

      // 2. Prepare Order Document
      const total = subtotal + shippingValue;
      const orderData = {
        id: orderId,
        customerName: fullName,
        phone,
        cep,
        address: `${address}, ${number}${complement ? ` - ${complement}` : ''}`,
        number,
        complement,
        neighborhood,
        city,
        state,
        items: cart.map((c) => ({
          productId: c.product.id,
          name: c.product.name,
          size: c.size,
          price: c.product.promoPrice || c.product.price,
          quantity: c.quantity,
          image: c.product.images[0]
        })),
        subtotal,
        shippingValue,
        shippingType,
        total,
        status: 'Pendente',
        paymentMethod,
        isPDV: false,
        createdAt: Date.now()
      };

      // 3. Write Order doc
      const orderDocRef = doc(collection(db, 'orders'), orderId);
      batch.set(orderDocRef, orderData);

      // 4. Commit batch
      await batch.commit();

      setCompletedOrder(orderData);
      setCheckoutComplete(true);
      clearCart();
    } catch (err) {
      console.error(err);
      alert('Erro ao finalizar o pedido. Por favor, tente novamente.');
    } finally {
      setCheckingOut(false);
    }
  };

  // Generate WhatsApp details link
  const getWhatsAppMessageUrl = () => {
    if (!completedOrder) return '#';
    const storeNumber = settings?.whatsapp || '5511999998888';
    
    let itemsText = '';
    completedOrder.items.forEach((item: any, i: number) => {
      itemsText += `\n- *${item.name}* (Tam: ${item.size}) x${item.quantity} [R$ ${item.price.toFixed(2)}]`;
    });

    const msg = `⚡ *NOVO PEDIDO - GABRIELL CONCEPT* ⚡\n\n` +
      `*ID do Pedido:* ${completedOrder.id}\n` +
      `*Cliente:* ${completedOrder.customerName}\n` +
      `*WhatsApp:* ${completedOrder.phone}\n\n` +
      `*Produtos:*${itemsText}\n\n` +
      `*Resumo Financeiro:*\n` +
      `- Subtotal: R$ ${completedOrder.subtotal.toFixed(2)}\n` +
      `- Frete (${completedOrder.shippingType}): R$ ${completedOrder.shippingValue.toFixed(2)}\n` +
      `- *Total:* R$ ${completedOrder.total.toFixed(2)}\n\n` +
      `*Forma de Pagamento:* ${completedOrder.paymentMethod}\n\n` +
      `*Endereço de Entrega:*\n` +
      `${completedOrder.address}\n` +
      `${completedOrder.neighborhood} - ${completedOrder.city}/${completedOrder.state}\n` +
      `CEP: ${completedOrder.cep}\n\n` +
      `Por favor, me informe as instruções para concluir o pagamento! Obrigado.`;

    return `https://wa.me/${storeNumber}?text=${encodeURIComponent(msg)}`;
  };

  if (checkoutComplete && completedOrder) {
    return (
      <div className="font-sans text-white min-h-[80vh] flex items-center justify-center py-12 px-4 bg-[#050505]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-xl bg-neutral-950 border border-white/5 p-8 rounded-3xl text-center space-y-6 relative overflow-hidden"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gold-500/5 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="w-16 h-16 rounded-full bg-gold-950/20 border border-gold-500/20 text-gold-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
            <CheckCircle2 size={32} />
          </div>

          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-mono text-gold-400 tracking-widest font-bold uppercase">PEDIDO ENVIADO</span>
            <h2 className="text-2xl font-display font-black uppercase text-white">PEDIDO REALIZADO COM SUCESSO!</h2>
            <p className="text-xs text-gray-500">
              O seu número de pedido é: <strong className="text-white font-mono text-sm">{completedOrder.id}</strong> (salve para rastrear posteriormente).
            </p>
          </div>

          {/* Checkout method specific simulation */}
          {completedOrder.paymentMethod === 'Pix' && (
            <div className="p-5 bg-white/2 border border-white/5 rounded-2xl max-w-sm mx-auto space-y-3">
              <p className="text-xs font-semibold text-white">PAGAMENTO VIA PIX (Simulado)</p>
              <div className="w-28 h-28 bg-white p-2 rounded-xl mx-auto flex items-center justify-center">
                <QrCode size={100} className="text-black" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] text-gray-500">Chave Pix Copia e Cola:</p>
                <div className="flex bg-black/60 border border-white/10 rounded-lg overflow-hidden items-center">
                  <span className="flex-1 text-[9px] font-mono text-gray-400 text-left px-3 truncate">
                    00020126580014BR.GOV.BCB.PIX0136gabriellconceptstore6304D24B
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('00020126580014BR.GOV.BCB.PIX0136gabriellconceptstore6304D24B');
                      alert('Chave Pix copiada para a área de transferência!');
                    }}
                    className="p-2 text-gold-400 hover:text-gold-300 border-l border-white/10 shrink-0"
                    title="Copiar Chave Pix"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4 pt-4 relative z-10">
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Para <strong className="text-white">agilizar o envio e aprovação imediata</strong>, clique no botão abaixo para nos enviar os detalhes do seu pedido e o comprovante diretamente no WhatsApp!
            </p>
            <div className="flex flex-col gap-2 max-w-xs mx-auto">
              <a
                href={getWhatsAppMessageUrl()}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-display font-bold text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg"
                id="btn-whatsapp-order"
              >
                ENVIAR NO WHATSAPP ⚡
              </a>
              <button
                onClick={() => setView('home')}
                className="w-full py-3 bg-white/2 border border-white/10 hover:border-white/20 text-xs font-semibold rounded-xl text-white transition-colors"
              >
                Voltar Para Home
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="font-sans text-white min-h-screen py-10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button
          onClick={() => setView('shop')}
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft size={14} /> VOLTAR PARA COMPRAS
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT: CHECKOUT DATA FIELDS (8 Columns) */}
          <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
            
            {/* Step Header */}
            <div>
              <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">ETAPA FINAL</p>
              <h2 className="text-2xl font-display font-black uppercase text-white mt-1">DADOS DE ENVIO</h2>
            </div>

            {/* Address Form container */}
            <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-none space-y-4">
              <h3 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-2">
                1. Informações Básicas
              </h3>
              
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Nome Completo *</label>
                <input
                  type="text"
                  placeholder="Seu nome e sobrenome"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Telefone (WhatsApp) *</label>
                  <input
                    type="text"
                    placeholder="(11) 99999-9999"
                    required
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono flex justify-between items-center">
                    <span>CEP *</span>
                    {calculatingShipping && <span className="text-[9px] text-gold-400 animate-pulse font-sans">Buscando...</span>}
                  </label>
                  <input
                    type="text"
                    placeholder="00000000"
                    maxLength={9}
                    required
                    value={cep}
                    onChange={(e) => handleCepChange(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
                  />
                </div>
              </div>

              <h3 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-2 pt-4">
                2. Endereço Completo
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Logradouro / Rua *</label>
                  <input
                    type="text"
                    placeholder="Ex: Av. Paulista"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Número *</label>
                  <input
                    type="text"
                    placeholder="Ex: 1000"
                    required
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Complemento</label>
                  <input
                    type="text"
                    placeholder="Ex: Apto 10"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Bairro *</label>
                  <input
                    type="text"
                    placeholder="Ex: Bela Vista"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Cidade *</label>
                  <input
                    type="text"
                    placeholder="Ex: São Paulo"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase font-mono">Estado *</label>
                  <input
                    type="text"
                    placeholder="Ex: SP"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-3 text-xs text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              {/* Shipping calculation choices */}
              {cep.length === 8 && (
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase font-mono flex items-center gap-1">
                    <Truck size={12} className="text-gold-400" /> OPÇÕES DE FRETE DISPONÍVEIS
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* PAC Option */}
                    <button
                      type="button"
                      onClick={() => setShippingType('PAC')}
                      className={`p-4 rounded-none border text-left flex justify-between items-center cursor-pointer transition-all ${
                        shippingType === 'PAC'
                          ? 'bg-gold-950/20 border-gold-400 text-white'
                          : 'bg-white/2 border-white/10 text-gray-400 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-white block uppercase tracking-wider">PAC (Correios)</span>
                        <span className="text-[10px] text-gray-500 block font-light">Prazo: {pacDays} {pacDays === 1 ? 'dia útil' : 'dias úteis'}</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-white">
                        R$ {pacValue.toFixed(2)}
                      </span>
                    </button>

                    {/* SEDEX Option */}
                    <button
                      type="button"
                      onClick={() => setShippingType('SEDEX')}
                      className={`p-4 rounded-none border text-left flex justify-between items-center cursor-pointer transition-all ${
                        shippingType === 'SEDEX'
                          ? 'bg-gold-950/20 border-gold-400 text-white'
                          : 'bg-white/2 border-white/10 text-gray-400 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-white block uppercase tracking-wider">SEDEX Express</span>
                        <span className="text-[10px] text-gray-500 block font-light">Prazo: {sedexDays} {sedexDays === 1 ? 'dia útil' : 'dias úteis'}</span>
                      </div>
                      <span className="text-sm font-mono font-bold text-white">
                        R$ {sedexValue.toFixed(2)}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Payment details */}
            <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-none space-y-4">
              <h3 className="text-xs font-display font-black tracking-widest text-white uppercase border-b border-white/10 pb-2">
                3. Forma de Pagamento
              </h3>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Pix')}
                  className={`p-3 rounded-none border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all text-center ${
                    paymentMethod === 'Pix'
                      ? 'bg-gold-500/10 border-gold-400 text-gold-400 font-bold'
                      : 'bg-white/2 border-white/10 text-gray-400'
                  }`}
                >
                  <QrCode size={18} />
                  <span className="text-[10px] font-bold tracking-wider">PIX (-5%)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cartão')}
                  className={`p-3 rounded-none border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all text-center ${
                    paymentMethod === 'Cartão'
                      ? 'bg-gold-500/10 border-gold-400 text-gold-400 font-bold'
                      : 'bg-white/2 border-white/10 text-gray-400'
                  }`}
                >
                  <CreditCard size={18} />
                  <span className="text-[10px] font-bold tracking-wider">CARTÃO</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Boleto')}
                  className={`p-3 rounded-none border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all text-center ${
                    paymentMethod === 'Boleto'
                      ? 'bg-gold-500/10 border-gold-400 text-gold-400 font-bold'
                      : 'bg-white/2 border-white/10 text-gray-400'
                  }`}
                >
                  <AlertCircle size={18} />
                  <span className="text-[10px] font-bold tracking-wider">BOLETO</span>
                </button>
              </div>

              {/* Conditional Card inputs */}
              {paymentMethod === 'Cartão' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="space-y-3 pt-3 overflow-hidden"
                >
                  <div className="space-y-1">
                    <label className="text-[9px] font-semibold text-gray-400 uppercase font-mono">Número do Cartão *</label>
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-semibold text-gray-400 uppercase font-mono">Nome Impresso no Cartão *</label>
                    <input
                      type="text"
                      placeholder="NOME COMPLETO"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                      className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400 uppercase"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-semibold text-gray-400 uppercase font-mono">Vencimento (MM/AA) *</label>
                      <input
                        type="text"
                        placeholder="MM/AA"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-semibold text-gray-400 uppercase font-mono">Código CVV *</label>
                      <input
                        type="password"
                        placeholder="000"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded-none px-4 py-2.5 text-xs text-white focus:outline-none focus:border-gold-400 font-mono"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Form submit button */}
            {cart.length > 0 && (
              <button
                type="submit"
                disabled={checkingOut}
                className="w-full py-4 bg-gold-400 hover:bg-white text-black font-display font-black text-xs tracking-widest rounded-none transition-all duration-300 shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                id="btn-submit-order"
              >
                {checkingOut ? 'PROCESSANDO PEDIDO...' : 'FINALIZAR PEDIDO'}
              </button>
            )}

          </form>

          {/* RIGHT: ORDER SUMMARY (4 Columns) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[10px] tracking-widest font-mono text-gold-400 uppercase font-bold">ITENS SELECIONADOS</p>
              <h2 className="text-2xl font-display font-black uppercase text-white mt-1">RESUMO</h2>
            </div>

            <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-none space-y-4">
              {/* Products list */}
              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 no-scrollbar border-b border-white/10 pb-4">
                {cart.length === 0 ? (
                  <p className="text-xs text-gray-500">Nenhum item selecionado.</p>
                ) : (
                  cart.map((item) => (
                    <div key={`${item.product.id}-${item.size}`} className="flex gap-3 items-center">
                      <img src={item.product.images[0]} alt="" className="w-10 h-10 object-cover rounded-none border border-white/10 bg-neutral-900" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-bold text-white truncate uppercase">{item.product.name}</h4>
                        <p className="text-[9px] text-gray-500 font-mono">Tam: {item.size} x{item.quantity}</p>
                      </div>
                      <span className="text-xs font-mono font-bold text-white">
                        R$ {((item.product.promoPrice || item.product.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Subtotal, Shipping, Totals calculations */}
              <div className="space-y-2 text-xs border-b border-white/5 pb-4">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">R$ {subtotal.toFixed(2)}</span>
                </div>
                {paymentMethod === 'Pix' && (
                  <div className="flex justify-between text-green-400 text-[11px]">
                    <span>Desconto PIX (5%)</span>
                    <span className="font-mono">- R$ {(subtotal * 0.05).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Frete ({shippingType})</span>
                  {calculatingShipping ? (
                    <span className="text-gold-400 animate-pulse">Calculando...</span>
                  ) : (
                    <span className="font-mono text-white">R$ {shippingValue.toFixed(2)}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-xs font-bold text-white uppercase font-display">Total do Pedido</span>
                <span className="text-lg font-mono font-black text-gold-400">
                  R$ {(subtotal - (paymentMethod === 'Pix' ? subtotal * 0.05 : 0) + shippingValue).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
