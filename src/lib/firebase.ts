import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, writeBatch } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Product, Category, StoreSettings } from '../types';

const firebaseConfig = {
  apiKey: "AIzaSyDngF2REduV_dtx4s3ooG1XX-hDH6U9-Cs",
  authDomain: "gen-lang-client-0764078049.firebaseapp.com",
  projectId: "gen-lang-client-0764078049",
  storageBucket: "gen-lang-client-0764078049.firebasestorage.app",
  messagingSenderId: "774726434975",
  appId: "1:774726434975:web:a8b327afb3e2ca3ddee2aa"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-gabriellconcepts-1fcb0da1-59f2-4d6b-8096-eda703962358");
export const auth = getAuth(app);

// Default Seed Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-camisas', name: 'Camisas & Hoodies', slug: 'camisas-hoodies', order: 1 },
  { id: 'cat-calcas', name: 'Calças Streetwear', slug: 'calcas-streetwear', order: 2 },
  { id: 'cat-calcados', name: 'Calçados & Sneakers', slug: 'calcados-sneakers', order: 3 },
  { id: 'cat-acessorios', name: 'Acessórios Premium', slug: 'acessorios', order: 4 },
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-hoodie-over',
    name: 'Moletom Oversized Gabriell Concept Black',
    description: 'Moletom com modelagem oversized exclusiva, confeccionado em algodão pesado premium (Heavyweight Cotton, 400 GSM). Capuz de camada dupla, sem cordões para uma estética clean e acabamento estonado luxo. Ideal para o estilo streetwear contemporâneo.',
    price: 349.90,
    promoPrice: 299.90,
    images: [
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'cat-camisas',
    sizes: { PP: 5, P: 12, M: 15, G: 10, GG: 8 },
    colors: ['Preto', 'Chumbo'],
    sku: 'GC-HD-OVER-BLK',
    weight: 0.8,
    status: 'active',
    featured: true,
    salesCount: 45,
    createdAt: Date.now(),
  },
  {
    id: 'prod-cargo-vandal',
    name: 'Calça Cargo Vandal Gabriell',
    description: 'Calça Cargo confeccionada em tecido Ripstop militar de alta resistência. Possui 6 bolsos funcionais estrategicamente posicionados, joelhos articulados e regulagem por cordão na barra para ajuste de modelagem jogger ou reta.',
    price: 279.90,
    images: [
      'https://images.unsplash.com/photo-1517438476312-10d79c07750d?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'cat-calcas',
    sizes: { PP: 2, P: 8, M: 12, G: 10, GG: 4 },
    colors: ['Preto', 'Caqui', 'Verde Oliva'],
    sku: 'GC-PT-CARG-VND',
    weight: 0.6,
    status: 'active',
    featured: true,
    salesCount: 38,
    createdAt: Date.now(),
  },
  {
    id: 'prod-sneaker-astral',
    name: 'Sneaker Astral Gabriell Gold Edition',
    description: 'O calçado definitivo da coleção Gabriell Concept. Confeccionado em couro legítimo granulado e camurça premium italiana. Palmilha com amortecimento inteligente de gel, detalhes em dourado metálico nas laterais e sola de borracha vulcanizada personalizada para conforto incomparável.',
    price: 599.90,
    promoPrice: 489.90,
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'cat-calcados',
    sizes: { '38': 3, '39': 6, '40': 8, '41': 10, '42': 8, '43': 4, '44': 2 },
    colors: ['Branco/Ouro', 'Preto/Ouro'],
    sku: 'GC-SNK-AST-GLD',
    weight: 1.2,
    status: 'active',
    featured: true,
    salesCount: 89,
    createdAt: Date.now(),
  },
  {
    id: 'prod-tee-minimalist',
    name: 'Camiseta Gabriell Heavyweight Minimalist',
    description: 'Camiseta de corte quadrado (Boxy Fit) em algodão egípcio 100%. Gola grossa canelada de 3cm que não laceia, bordado sutil Gabriell no peito e costuras reforçadas em linha de alta tenacidade.',
    price: 149.90,
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'cat-camisas',
    sizes: { PP: 10, P: 20, M: 25, G: 20, GG: 12 },
    colors: ['Off-White', 'Preto', 'Cacau'],
    sku: 'GC-TS-MIN-OFF',
    weight: 0.3,
    status: 'active',
    featured: false,
    salesCount: 15,
    createdAt: Date.now(),
  },
  {
    id: 'prod-bone-street',
    name: 'Boné Gabriell Concept Dad Hat',
    description: 'Boné Dad Hat em sarja premium com lavagem estonada vintage. Ajuste em fivela de latão envelhecido e o logo Gabriell icônico bordado em alta definição.',
    price: 119.90,
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1534215754734-18e55d13ce35?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'cat-acessorios',
    sizes: { 'Tamanho Único': 50 },
    colors: ['Chumbo', 'Verde Militar', 'Caqui'],
    sku: 'GC-AC-BON-DH',
    weight: 0.15,
    status: 'active',
    featured: false,
    salesCount: 60,
    createdAt: Date.now(),
  }
];

const DEFAULT_SETTINGS: StoreSettings = {
  id: 'global-settings',
  name: 'Gabriell Concept',
  logo: 'GC',
  address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP, 01310-100',
  phone: '(11) 99999-8888',
  whatsapp: '5511999998888',
  instagram: 'gabriell_concept',
  facebook: 'gabriellconcept',
  tiktok: 'gabriell_concept',
  shippingBasePAC: 15.90,
  shippingBaseSEDEX: 29.90,
  heroBanners: [
    {
      id: 'banner-1',
      image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&q=80&w=1200',
      title: 'CAMISAS STREETWEAR HEAVYWEIGHT',
      subtitle: 'Camisas oversized com algodão premium de 260g/m² e caimento perfeito para o estilo urbano.',
      link: '#produtos'
    },
    {
      id: 'banner-2',
      image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=1200',
      title: 'SNEAKERS & STREET FOOTWEAR',
      subtitle: 'Tênis exclusivos selecionados para elevar seu outfit. Design premium com conforto inigualável.',
      link: '#produtos'
    },
    {
      id: 'banner-3',
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=1200',
      title: 'HOODIES & MOLETONS PESADOS',
      subtitle: 'Coleção de moletons e calças com acabamento premium estonado e gola canelada de alta densidade.',
      link: '#produtos'
    }
  ]
};

// Seeder function to populate initial state if Firestore is empty
export async function seedDatabaseIfEmpty() {
  try {
    const settingsDocRef = doc(db, 'settings', 'global-settings');
    const settingsSnap = await getDoc(settingsDocRef);
    
    if (!settingsSnap.exists()) {
      console.log('Seeding store settings...');
      await setDoc(settingsDocRef, DEFAULT_SETTINGS);

      console.log('Seeding categories...');
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }

      console.log('Seeding products...');
      for (const prod of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }

      console.log('Seeding completed successfully!');
    } else {
      console.log('Database already initialized. Checking for updated hero banners...');
      const currentData = settingsSnap.data();
      const needsUpdate = !currentData.heroBanners || 
        currentData.heroBanners.some((b: any) => b.image.includes('1483985988355-763728e1935b') || b.image.includes('1441986300917-64674bd600d8'));
      
      if (needsUpdate) {
        console.log('Updating hero banners to men\'s streetwear, shirts, and sneakers...');
        await updateDoc(settingsDocRef, {
          heroBanners: DEFAULT_SETTINGS.heroBanners
        });
      }
    }
  } catch (error) {
    console.error('Error seeding Firestore:', error);
  }
}
