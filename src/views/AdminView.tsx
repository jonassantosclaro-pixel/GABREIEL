import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { db, auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Product, Category, Order, StoreSettings } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { 
  Store, LayoutDashboard, Plus, Edit2, Trash2, Settings, ShoppingBag, FolderKanban, 
  ListOrdered, Calculator, PlusCircle, MinusCircle, RefreshCw, Check, LogOut, Search, Eye 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminView: React.FC = () => {
  const { adminUser, categories, products, settings, setView } = useApp();

  // Navigation states inside admin
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'orders' | 'pdv' | 'settings'>('dashboard');

  // Auth local states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Firestore local state listeners specifically for admin
  const [orders, setOrders] = useState<Order[]>([]);

  // Product Editor states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState(0);
  const [pPromoPrice, setPPromoPrice] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pImages, setPImages] = useState<string[]>(['']);
  const [pSku, setPSku] = useState('');
  const [pWeight, setPWeight] = useState(0.5);
  const [pStatus, setPStatus] = useState<'active' | 'inactive'>('active');
  const [pFeatured, setPFeatured] = useState(false);
  const [pSizes, setPSizes] = useState<{ [size: string]: number }>({
    PP: 0, P: 0, M: 0, G: 0, GG: 0
  });

  // Category Editor states
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catOrder, setCatOrder] = useState(1);

  // PDV Local States (POS)
  const [pdvCart, setPdvCart] = useState<{ product: Product; size: string; quantity: number }[]>([]);
  const [pdvSearchQuery, setPdvSearchQuery] = useState('');
  const [pdvReceivedMoney, setPdvReceivedMoney] = useState('');
  const [selectedPdvProductSize, setSelectedPdvProductSize] = useState<{ [id: string]: string }>({});

  // Settings local states
  const [setStoreName, setSetStoreName] = useState('');
  const [setStoreLogo, setSetStoreLogo] = useState('');
  const [setStorePhone, setSetStorePhone] = useState('');
  const [setStoreWhatsapp, setSetStoreWhatsapp] = useState('');
  const [setStoreAddress, setSetStoreAddress] = useState('');
  const [setBasePac, setSetBasePac] = useState(15.90);
  const [setBaseSedex, setSetBaseSedex] = useState(29.90);

  // Fetch admin-level real-time listener for Orders
  useEffect(() => {
    if (adminUser) {
      const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const unsubOrders = onSnapshot(ordersQuery, (snap) => {
        const orderList: Order[] = [];
        snap.forEach((doc) => {
          orderList.push({ id: doc.id, ...doc.data() } as Order);
        });
        setOrders(orderList);
      });
      return unsubOrders;
    }
  }, [adminUser]);

  // Load Settings into states when tab opened
  useEffect(() => {
    if (settings) {
      setSetStoreName(settings.name);
      setSetStoreLogo(settings.logo);
      setSetStorePhone(settings.phone);
      setSetStoreWhatsapp(settings.whatsapp);
      setSetStoreAddress(settings.address);
      setSetBasePac(settings.shippingBasePAC);
      setSetBaseSedex(settings.shippingBaseSEDEX);
    }
  }, [settings, activeTab]);

  // Handle Login / Admin Auto provisioning
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);

    try {
      // Direct Firebase signin
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.warn('First login failed, attempting auto provisioning...');
      // Auto-provision specified admin user if missing
      if (email === 'gabriel@x.com' && password === 'gabriel4321') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
          alert('Conta de administrador provisionada com sucesso!');
        } catch (provisionErr: any) {
          console.error(provisionErr);
          alert('Erro ao provisionar usuário. Contate suporte.');
        }
      } else {
        alert('Credenciais inválidas para o painel administrador.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // PRODUCT CRUD OPERATIONS
  const handleOpenProductModal = (product: Product | null = null) => {
    if (product) {
      setEditingProduct(product);
      setPName(product.name);
      setPDesc(product.description);
      setPPrice(product.price);
      setPPromoPrice(product.promoPrice ? String(product.promoPrice) : '');
      setPCategory(product.category);
      setPImages(product.images.length > 0 ? product.images : ['']);
      setPSku(product.sku);
      setPWeight(product.weight);
      setPStatus(product.status);
      setPFeatured(product.featured);
      setPSizes(product.sizes);
    } else {
      setEditingProduct(null);
      setPName('');
      setPDesc('');
      setPPrice(0);
      setPPromoPrice('');
      setPCategory(categories[0]?.id || '');
      setPImages(['']);
      setPSku(`GC-PRD-${Math.floor(1000 + Math.random() * 9000)}`);
      setPWeight(0.5);
      setPStatus('active');
      setPFeatured(false);
      setPSizes({ PP: 10, P: 10, M: 10, G: 10, GG: 10 });
    }
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanImages = pImages.filter((img) => img.trim() !== '');
    if (cleanImages.length === 0) {
      alert('Insira ao menos um link de imagem para o produto.');
      return;
    }

    const payload: Partial<Product> = {
      name: pName,
      description: pDesc,
      price: Number(pPrice),
      promoPrice: pPromoPrice ? Number(pPromoPrice) : undefined,
      category: pCategory,
      images: cleanImages,
      sku: pSku,
      weight: Number(pWeight),
      status: pStatus,
      featured: pFeatured,
      sizes: pSizes,
    };

    try {
      const prodId = editingProduct ? editingProduct.id : `prod-${Date.now()}`;
      if (!editingProduct) {
        payload.createdAt = Date.now();
        payload.salesCount = 0;
      }
      await setDoc(doc(db, 'products', prodId), payload, { merge: true });
      setIsProductModalOpen(false);
      alert('Produto salvo com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar produto.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Tem certeza de que deseja deletar este produto?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        alert('Produto deletado com sucesso.');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // CATEGORY CRUD OPERATIONS
  const handleOpenCatModal = (cat: Category | null = null) => {
    if (cat) {
      setEditingCategory(cat);
      setCatName(cat.name);
      setCatSlug(cat.slug);
      setCatOrder(cat.order);
    } else {
      setEditingCategory(null);
      setCatName('');
      setCatSlug('');
      setCatOrder(categories.length + 1);
    }
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Category = {
      id: editingCategory ? editingCategory.id : `cat-${Date.now()}`,
      name: catName,
      slug: catSlug || catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      order: Number(catOrder),
    };

    try {
      await setDoc(doc(db, 'categories', payload.id), payload);
      setIsCatModalOpen(false);
      alert('Categoria salva com sucesso!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm('Deletar esta categoria também afetará filtros no site público. Continuar?')) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  // ORDER STATUS UPDATE
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      alert('Status do pedido atualizado!');
    } catch (err) {
      console.error(err);
    }
  };

  // POS (PDV) OPERATIONS
  const handleAddPdvItem = (product: Product) => {
    const size = selectedPdvProductSize[product.id];
    if (!size) {
      alert('Por favor, selecione o tamanho primeiro no PDV.');
      return;
    }

    const availableStock = product.sizes[size] || 0;
    if (availableStock <= 0) {
      alert('Erro: Produto esgotado para o tamanho selecionado.');
      return;
    }

    setPdvCart((prev) => {
      const idx = prev.findIndex((item) => item.product.id === product.id && item.size === size);
      if (idx > -1) {
        if (prev[idx].quantity >= availableStock) {
          alert('Erro: Quantidade máxima de estoque excedida no PDV.');
          return prev;
        }
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const handleRemovePdvItem = (productId: string, size: string) => {
    setPdvCart((prev) => prev.filter((it) => !(it.product.id === productId && it.size === size)));
  };

  const handleFinishPdvSale = async () => {
    if (pdvCart.length === 0) return;

    try {
      const saleId = `GC-PDV-${Math.floor(100000 + Math.random() * 900000)}`;
      const subtotal = pdvCart.reduce((sum, item) => sum + (item.product.promoPrice || item.product.price) * item.quantity, 0);

      // Save to orders with PDV flags
      const orderPayload = {
        id: saleId,
        customerName: 'Cliente Presencial (PDV)',
        phone: '-',
        cep: '-',
        address: 'Venda Balcão (Loja Física)',
        items: pdvCart.map((it) => ({
          productId: it.product.id,
          name: it.product.name,
          size: it.size,
          price: it.product.promoPrice || it.product.price,
          quantity: it.quantity,
          image: it.product.images[0]
        })),
        subtotal,
        shippingValue: 0,
        shippingType: 'PDV',
        total: subtotal,
        status: 'Pago',
        paymentMethod: 'PDV',
        isPDV: true,
        createdAt: Date.now()
      };

      // Decrement inventory in Firestore for items bought
      for (const item of pdvCart) {
        const docRef = doc(db, 'products', item.product.id);
        const sizesCopy = { ...item.product.sizes };
        sizesCopy[item.size] = (sizesCopy[item.size] || 0) - item.quantity;
        await updateDoc(docRef, { sizes: sizesCopy });
      }

      await setDoc(doc(db, 'orders', saleId), orderPayload);
      alert('Venda PDV finalizada com sucesso e estoque atualizado!');
      setPdvCart([]);
      setPdvReceivedMoney('');
    } catch (err) {
      console.error(err);
      alert('Erro ao finalizar venda PDV.');
    }
  };

  // SETTINGS UPDATE
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'settings', 'global-settings'), {
        name: setStoreName,
        logo: setSetStoreLogo,
        phone: setStorePhone,
        whatsapp: setStoreWhatsapp,
        address: setStoreAddress,
        shippingBasePAC: Number(setBasePac),
        shippingBaseSEDEX: Number(setBaseSedex),
      });
      alert('Configurações salvas com sucesso!');
    } catch (err) {
      console.error(err);
    }
  };

  // ANALYTICS DERIVED METRICS FOR GRAPH
  const todaySales = orders
    .filter((o) => o.status !== 'Cancelado' && new Date(o.createdAt).toDateString() === new Date().toDateString())
    .reduce((sum, o) => sum + o.total, 0);

  const monthSales = orders
    .filter((o) => o.status !== 'Cancelado' && new Date(o.createdAt).getMonth() === new Date().getMonth())
    .reduce((sum, o) => sum + o.total, 0);

  const pendingCount = orders.filter((o) => o.status === 'Pendente').length;
  const lowStockProducts = products.filter((p) => Object.values(p.sizes).some((qty) => (qty as number) <= 2));

  // Generate Recharts interactive sales data points
  const graphData = orders
    .filter((o) => o.status !== 'Cancelado')
    .slice(0, 7)
    .map((o) => ({
      name: o.id.replace('GC-ORD-', 'Ped '),
      Valor: o.total,
    }))
    .reverse();

  if (!adminUser) {
    // 1. LOGIN SCREEN
    return (
      <div className="font-sans text-white min-h-[85vh] flex items-center justify-center py-12 px-4 bg-[#050505]">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-[#0c0c0c] border border-white/5 p-8 rounded-3xl space-y-6 text-center"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-950/20 border border-gold-500/20 text-gold-400 flex items-center justify-center mx-auto">
            <Store size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-display font-black uppercase text-white">PAINEL GABRIELL ADMIN</h2>
            <p className="text-xs text-gray-500">
              Entre com suas credenciais para gerenciar catálogo, estoque, pedidos e efetuar vendas presenciais.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Email Administrador</label>
              <input
                type="email"
                required
                placeholder="gabriel@x.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-gold-400"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Senha Secreta</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-gold-500 hover:bg-gold-400 text-black font-display font-bold text-xs tracking-wider rounded-xl transition-colors cursor-pointer"
              id="btn-admin-signin"
            >
              {authLoading ? 'AUTENTICANDO...' : 'ENTRAR NO PAINEL'}
            </button>
          </form>

          <div className="p-3 bg-white/2 border border-white/5 rounded-xl text-[10px] text-gray-500 font-mono text-left space-y-1">
            <p className="font-semibold text-white">⚠️ Informação do Sistema:</p>
            <p>Se as credenciais padrão do teste não existirem na nuvem, o login irá criar a conta automaticamente no primeiro clique.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. DASHBOARD SHELL
  return (
    <div className="font-sans text-white min-h-screen bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row gap-8">
        
        {/* Left Side: Sidebar Nav */}
        <aside className="w-full md:w-64 shrink-0 space-y-2">
          <div className="p-4 rounded-2xl bg-neutral-950 border border-white/5 space-y-2 mb-6">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Painel Administrador</p>
            <h3 className="font-display font-black uppercase text-sm">GABRIELL CONCEPT</h3>
          </div>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'dashboard' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <LayoutDashboard size={15} /> Visão Geral
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'products' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShoppingBag size={15} /> Gerir Produtos
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'categories' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <FolderKanban size={15} /> Categorias
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'orders' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ListOrdered size={15} /> Pedidos ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('pdv')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'pdv' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Calculator size={15} /> Frente de Caixa (PDV)
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all ${
              activeTab === 'settings' ? 'bg-gold-500 text-black shadow' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings size={15} /> Configurações
          </button>

          <button
            onClick={() => auth.signOut()}
            className="w-full p-3.5 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 text-red-400 hover:bg-red-950/20 transition-all border-t border-white/5 mt-8"
          >
            <LogOut size={15} /> Sair do Painel
          </button>
        </aside>

        {/* Right Side: Tab Contents */}
        <main className="flex-1 space-y-6">
          
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-display font-black uppercase">Visão Geral da Loja</h2>
              
              {/* Metrics cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white/2 border border-white/5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Vendas Hoje</span>
                  <span className="text-xl font-mono font-bold text-white block mt-1">R$ {todaySales.toFixed(2)}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white/2 border border-white/5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Vendas do Mês</span>
                  <span className="text-xl font-mono font-bold text-white block mt-1">R$ {monthSales.toFixed(2)}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white/2 border border-white/5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Pedidos Pendentes</span>
                  <span className="text-xl font-mono font-bold text-gold-400 block mt-1">{pendingCount}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white/2 border border-white/5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono font-bold block">Estoque Crítico</span>
                  <span className="text-xl font-mono font-bold text-red-400 block mt-1">{lowStockProducts.length} itens</span>
                </div>
              </div>

              {/* Sales graph */}
              {graphData.length > 0 && (
                <div className="p-6 rounded-2xl bg-white/2 border border-white/5 space-y-4">
                  <h3 className="text-xs font-display font-bold tracking-widest text-gray-400 uppercase">Evolução de Vendas Recentes</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={graphData}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ab834c" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#ab834c" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" stroke="#666" fontSize={10} />
                        <YAxis stroke="#666" fontSize={10} />
                        <Tooltip contentStyle={{ background: '#0e0e0e', border: '1px solid rgba(255,255,255,0.1)' }} />
                        <Area type="monotone" dataKey="Valor" stroke="#ab834c" fillOpacity={1} fill="url(#colorVal)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS CATALOG MANAGER */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-display font-black uppercase">Gerenciamento de Produtos</h2>
                <button
                  onClick={() => handleOpenProductModal(null)}
                  className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-black text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                  id="btn-admin-add-product"
                >
                  <Plus size={14} /> NOVO PRODUTO
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-neutral-950/40 border border-white/5 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/2 text-gray-400 font-mono text-[10px] uppercase">
                      <th className="p-4">Capa</th>
                      <th className="p-4">Produto / SKU</th>
                      <th className="p-4">Preço</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((prod) => (
                      <tr key={prod.id} className="border-b border-white/5 hover:bg-white/2">
                        <td className="p-4">
                          <img src={prod.images[0]} alt="" className="w-10 h-10 object-cover rounded-lg bg-neutral-900 border border-white/5" />
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-white">{prod.name}</p>
                          <p className="text-[10px] font-mono text-gray-500">{prod.sku}</p>
                        </td>
                        <td className="p-4">
                          {prod.promoPrice ? (
                            <div>
                              <span className="font-bold text-white font-mono">R$ {prod.promoPrice.toFixed(2)}</span>
                              <span className="text-[10px] text-gray-500 line-through font-mono block">R$ {prod.price.toFixed(2)}</span>
                            </div>
                          ) : (
                            <span className="font-bold text-white font-mono">R$ {prod.price.toFixed(2)}</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            prod.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {prod.status === 'active' ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenProductModal(prod)}
                            className="p-1.5 bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-white/20 rounded-lg"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-1.5 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES MANAGER */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-display font-black uppercase">Gerenciamento de Categorias</h2>
                <button
                  onClick={() => handleOpenCatModal(null)}
                  className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-black text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> NOVA CATEGORIA
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="p-5 rounded-2xl bg-white/2 border border-white/5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">{cat.name}</p>
                      <p className="text-[10px] font-mono text-gray-500">Slug: {cat.slug} | Ordem: {cat.order}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenCatModal(cat)}
                        className="p-1.5 bg-white/5 border border-white/15 text-gray-400 hover:text-white rounded-lg"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS CATALOG TABLE */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-xl font-display font-black uppercase">Pedidos de Clientes ({orders.length})</h2>

              <div className="bg-neutral-950/40 border border-white/5 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/2 text-gray-400 font-mono text-[10px] uppercase">
                      <th className="p-4">Pedido ID</th>
                      <th className="p-4">Comprador</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Forma</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id} className="border-b border-white/5 hover:bg-white/2">
                        <td className="p-4 font-mono font-bold text-gold-400">{ord.id}</td>
                        <td className="p-4">
                          <p className="font-semibold text-white">{ord.customerName}</p>
                          <p className="text-[10px] text-gray-500">{ord.phone}</p>
                        </td>
                        <td className="p-4 font-mono font-bold">R$ {ord.total.toFixed(2)}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[9px]">
                            {ord.paymentMethod}
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                            className="bg-neutral-950 text-[11px] font-semibold text-white border border-white/10 rounded-lg px-2.5 py-1"
                          >
                            <option value="Pendente">Pendente</option>
                            <option value="Pago">Pago</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Entregue">Entregue</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => {
                              alert(`Detalhes do Envio:\n${ord.address}\n\nItens:\n${ord.items.map((i) => `• ${i.name} (${i.size}) x${i.quantity}`).join('\n')}`);
                            }}
                            className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white"
                            title="Ver Detalhes do Pedido"
                          >
                            <Eye size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: POINT OF SALE TERMINAL (PDV) */}
          {activeTab === 'pdv' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
              
              {/* Product catalog drawer for checkout adding (7 columns) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h2 className="text-xl font-display font-black uppercase">Terminal de Vendas (PDV)</h2>
                  
                  <div className="relative w-48">
                    <input
                      type="text"
                      placeholder="Pesquisa rápida..."
                      value={pdvSearchQuery}
                      onChange={(e) => setPdvSearchQuery(e.target.value)}
                      className="w-full bg-neutral-950 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" size={13} />
                  </div>
                </div>

                {/* PDV Interactive product list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {products
                    .filter((p) => p.status === 'active' && p.name.toLowerCase().includes(pdvSearchQuery.toLowerCase()))
                    .slice(0, 6)
                    .map((prod) => {
                      const sizeOptions = Object.entries(prod.sizes).filter(([_, qty]) => (qty as number) > 0);
                      return (
                        <div key={prod.id} className="p-4 bg-white/2 border border-white/5 rounded-2xl flex flex-col justify-between gap-3">
                          <div className="flex gap-3">
                            <img src={prod.images[0]} alt="" className="w-12 h-12 object-cover rounded-lg border border-white/5" />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">{prod.name}</h4>
                              <p className="text-[10px] text-gold-400 font-mono mt-0.5">R$ {(prod.promoPrice || prod.price).toFixed(2)}</p>
                            </div>
                          </div>

                          {/* Size select dropdown */}
                          <div className="flex items-center gap-2">
                            <select
                              value={selectedPdvProductSize[prod.id] || ''}
                              onChange={(e) => setSelectedPdvProductSize({ ...selectedPdvProductSize, [prod.id]: e.target.value })}
                              className="flex-1 bg-black text-[10px] text-white border border-white/10 rounded-lg px-2 py-1 focus:outline-none"
                            >
                              <option value="">Selecione Tam</option>
                              {sizeOptions.map(([size, stock]) => (
                                <option key={size} value={size}>
                                  {size} (Qtd: {stock})
                                </option>
                              ))}
                            </select>
                            
                            <button
                              onClick={() => handleAddPdvItem(prod)}
                              className="p-1.5 bg-gold-500 text-black rounded-lg hover:bg-gold-400"
                              title="Adicionar ao carrinho PDV"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* PDV Cart bill (5 columns) */}
              <div className="lg:col-span-5 p-6 bg-[#0c0c0c] border border-white/5 rounded-2xl space-y-6">
                <h3 className="text-xs font-display font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">
                  Cupom de Venda
                </h3>

                {/* POS Item list */}
                <div className="space-y-3 max-h-[30vh] overflow-y-auto pr-2 no-scrollbar">
                  {pdvCart.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-6">Nenhum item adicionado à venda presencial.</p>
                  ) : (
                    pdvCart.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs text-gray-300">
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate">{it.product.name}</p>
                          <p className="text-[9px] text-gray-500 font-mono">Tam: {it.size} x{it.quantity}</p>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span>R$ {((it.product.promoPrice || it.product.price) * it.quantity).toFixed(2)}</span>
                          <button onClick={() => handleRemovePdvItem(it.product.id, it.size)} className="text-red-400 hover:text-red-300">
                            ✕
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Subtotal, changes and calculator */}
                {pdvCart.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-gray-400">Total Venda:</span>
                      <span className="text-lg font-mono font-black text-white">
                        R$ {pdvCart.reduce((sum, item) => sum + (item.product.promoPrice || item.product.price) * item.quantity, 0).toFixed(2)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-500 font-mono block">Valor Recebido (R$):</label>
                        <input
                          type="number"
                          placeholder="Ex: 200"
                          value={pdvReceivedMoney}
                          onChange={(e) => setPdvReceivedMoney(e.target.value)}
                          className="w-full bg-black text-xs font-mono text-white px-3 py-2 rounded-lg border border-white/10"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-500 font-mono block">Troco Calculado:</label>
                        <div className="text-sm font-mono font-bold text-green-400 pt-1.5">
                          {pdvReceivedMoney 
                            ? `R$ ${(Number(pdvReceivedMoney) - pdvCart.reduce((sum, item) => sum + (item.product.promoPrice || item.product.price) * item.quantity, 0)).toFixed(2)}` 
                            : 'R$ 0.00'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleFinishPdvSale}
                      className="w-full py-3 bg-gold-500 hover:bg-gold-400 text-black text-xs font-display font-bold tracking-widest rounded-xl transition-colors"
                    >
                      FINALIZAR VENDA FISCAL
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 6: STORE SETTINGS MANAGER */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="p-6 bg-[#0c0c0c] border border-white/5 rounded-2xl space-y-6">
              <h2 className="text-xl font-display font-black uppercase border-b border-white/5 pb-3">Ajustes da Loja</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Nome da Loja</label>
                  <input
                    type="text"
                    required
                    value={setStoreName}
                    onChange={(e) => setSetStoreName(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Iniciais Logo</label>
                  <input
                    type="text"
                    required
                    value={setStoreLogo}
                    onChange={(e) => setSetStoreLogo(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Telefone de Contato</label>
                  <input
                    type="text"
                    required
                    value={setStorePhone}
                    onChange={(e) => setSetStorePhone(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">WhatsApp (Código do País + DDD + Número)</label>
                  <input
                    type="text"
                    required
                    value={setStoreWhatsapp}
                    onChange={(e) => setSetStoreWhatsapp(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">Endereço Físico</label>
                <input
                  type="text"
                  required
                  value={setStoreAddress}
                  onChange={(e) => setSetStoreAddress(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-white/5"></div>

              <button
                type="submit"
                className="px-6 py-3 bg-gold-500 hover:bg-gold-400 text-black font-display font-bold text-xs tracking-wider rounded-xl transition-colors cursor-pointer"
              >
                SALVAR AJUSTES GLOBAIS
              </button>
            </form>
          )}

        </main>
      </div>

      {/* 3. CRUD DIALOGS / MODALS */}
      {/* Product CRUD Modal */}
      <AnimatePresence>
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setIsProductModalOpen(false)} className="fixed inset-0 bg-black" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-2xl bg-[#0f0f0f] border border-white/10 p-8 rounded-2xl space-y-4 max-h-[85vh] overflow-y-auto z-50 text-left">
              <h3 className="text-base font-display font-bold uppercase">{editingProduct ? 'Editar Produto' : 'Adicionar Produto'}</h3>
              
              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs text-gray-400">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase">Nome do Produto</label>
                    <input type="text" required value={pName} onChange={(e) => setPName(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase">SKU Identificador</label>
                    <input type="text" required value={pSku} onChange={(e) => setPSku(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-white uppercase">Descrição Detalhada</label>
                  <textarea required rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase">Preço Base (R$)</label>
                    <input type="number" step="0.1" required value={pPrice} onChange={(e) => setPPrice(Number(e.target.value))} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase">Preço Promocional (R$)</label>
                    <input type="number" step="0.1" value={pPromoPrice} onChange={(e) => setPPromoPrice(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase">Categoria</label>
                    <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white">
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Sizing Stock fields */}
                <div className="space-y-2">
                  <label className="font-bold text-white uppercase block">Inventário por Tamanho</label>
                  <div className="grid grid-cols-5 gap-2">
                    {Object.keys(pSizes).map((sz) => (
                      <div key={sz} className="p-2 border border-white/5 rounded-lg bg-black text-center">
                        <span className="font-mono text-[10px] font-bold text-white block">{sz}</span>
                        <input
                          type="number"
                          value={pSizes[sz] || 0}
                          onChange={(e) => setPSizes({ ...pSizes, [sz]: Number(e.target.value) })}
                          className="w-full bg-transparent text-center text-xs font-mono font-bold text-gold-400 mt-1 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Images list inputs */}
                <div className="space-y-3 bg-[#0c0c0c] p-4 border border-white/10 rounded-none">
                  <label className="font-display font-black text-xs text-white uppercase block tracking-wider">
                    FOTOS DO PRODUTO (URLs EXTERNAS)
                  </label>
                  <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                    Insira URLs de imagens hospedadas (ex: Unsplash, Imgur, Postimages). Você pode adicionar múltiplos links para criar o carrossel de fotos do produto.
                  </p>
                  
                  <div className="space-y-2">
                    {pImages.map((img, index) => (
                      <div key={index} className="flex gap-2 items-center bg-black/60 p-2 border border-white/5">
                        {img.trim() !== '' && (
                          <div className="w-12 h-12 shrink-0 bg-neutral-900 border border-white/10 overflow-hidden relative">
                            <img
                              src={img}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1594322436404-5a0526db4d13?q=80&w=200&auto=format&fit=crop';
                              }}
                            />
                            <span className="absolute bottom-0 right-0 bg-black/80 px-1 py-0.5 text-[8px] font-mono text-white">#{index + 1}</span>
                          </div>
                        )}
                        <div className="flex-1">
                          <input
                            type="text"
                            placeholder="https://images.unsplash.com/photo-..."
                            value={img}
                            onChange={(e) => {
                              const next = [...pImages];
                              next[index] = e.target.value;
                              setPImages(next);
                            }}
                            className="w-full bg-transparent border-none text-xs text-white focus:outline-none focus:ring-0 px-1 py-1 font-mono placeholder:text-gray-600"
                          />
                        </div>
                        {pImages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setPImages(pImages.filter((_, i) => i !== index))}
                            className="p-2 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 rounded-none cursor-pointer"
                            title="Remover imagem"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPImages([...pImages, ''])}
                    className="text-xs text-gold-400 hover:text-white font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 pt-1 cursor-pointer transition-colors"
                  >
                    + ADICIONAR NOVA URL DE FOTO
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div className="space-y-1">
                    <label className="font-bold text-white uppercase block">Status Produto</label>
                    <select value={pStatus} onChange={(e) => setPStatus(e.target.value as any)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white">
                      <option value="active">Ativo (Visível na loja)</option>
                      <option value="inactive">Inativo (Oculto)</option>
                    </select>
                  </div>
                  <div className="space-y-2 pt-5">
                    <button
                      type="button"
                      onClick={() => setPFeatured(!pFeatured)}
                      className={`px-4 py-2 rounded-lg border text-xs font-semibold ${
                        pFeatured ? 'bg-gold-500 text-black border-gold-500' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      {pFeatured ? '★ PRODUTO DESTAQUE ATIVO' : '☆ Marcar como Destaque'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button type="button" onClick={() => setIsProductModalOpen(false)} className="w-full py-3 bg-white/2 hover:bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-white">Cancelar</button>
                  <button type="submit" className="w-full py-3 bg-gold-500 hover:bg-gold-400 text-black font-display font-bold text-xs tracking-wider rounded-xl">Salvar Produto</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Category CRUD Modal */}
      <AnimatePresence>
        {isCatModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setIsCatModalOpen(false)} className="fixed inset-0 bg-black" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-sm bg-[#0f0f0f] border border-white/10 p-8 rounded-2xl space-y-4 z-50 text-left">
              <h3 className="text-base font-display font-bold uppercase">{editingCategory ? 'Editar Categoria' : 'Adicionar Categoria'}</h3>
              
              <form onSubmit={handleSaveCategory} className="space-y-4 text-xs text-gray-400">
                <div className="space-y-1">
                  <label className="font-bold text-white uppercase">Nome da Categoria</label>
                  <input type="text" required value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white" />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-white uppercase">Ordem de Exibição</label>
                  <input type="number" required value={catOrder} onChange={(e) => setCatOrder(Number(e.target.value))} className="w-full bg-black border border-white/10 px-3 py-2.5 rounded-lg text-white font-mono" />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button type="button" onClick={() => setIsCatModalOpen(false)} className="w-full py-3 bg-white/2 border border-white/5 rounded-xl text-xs font-bold text-white">Cancelar</button>
                  <button type="submit" className="w-full py-3 bg-gold-500 text-black font-display font-bold text-xs tracking-wider rounded-xl">Salvar Categoria</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
