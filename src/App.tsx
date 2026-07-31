import React, { useState, useEffect } from 'react';
import Menu from './components/Menu';
import Admin from './components/Admin';
import Footer from './components/Footer';
import { db } from './firebase';
import { doc, onSnapshot, setDoc, getDocs, collection } from 'firebase/firestore';
import { Settings } from './types';
import { Toaster, toast } from 'sonner';

import { DEFAULT_LOGO, DEFAULT_BACKGROUND, INITIAL_PRODUCTS, INITIAL_CATEGORIES } from './constants';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    logo: DEFAULT_LOGO,
    primaryColor: '#865d39',
    whatsappNumber: '',
    whatsappCountryCode: '+55',
    slug: 'easy-beauty',
    brandName: 'EASY BEAUTY',
    slogan: 'Elevate Your Beauty',
    welcomeSlogan: 'Select your experience',
    hairSlogan: 'Define your style',
    makeupSlogan: 'Enhance your beauty',
    nailsSlogan: 'Perfect your touch',
    whatsappClosingMessage: 'Your moment of care is almost set. Thank you for choosing Easy Beauty. Please wait while we review your request—we’ll reach out soon for the final confirmation.',
    whatsappPostAtendimentoMessage: 'Thank you for choosing us! We hope you loved your experience. See you soon!',
    backgroundImage: DEFAULT_BACKGROUND,
    glassColor: 'rgba(255, 255, 255, 0.4)',
    textColor: '#000000',
    language: 'en',
    currency: 'BRL',
    checkoutTitle: 'Just one last step',
    infoBlock1Title: 'Your data is safe with us. We use this info',
    infoBlock2Title: 'Almost there! After filling this out, our team'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    if (path === '/admin' || hash === '#/admin' || hash === '#admin') {
      setIsAdmin(true);
    }

    // Timeout de 10 segundos para o loading
    const loadingTimeout = setTimeout(() => {
      if (loading) {
        console.warn("Loading timeout: Firebase connection taking too long.");
        setLoading(false);
      }
    }, 10000);

    const unsub = onSnapshot(doc(db, 'configuracoes', 'geral'), async (docSnap) => {
      clearTimeout(loadingTimeout);
      if (docSnap.exists()) {
        const data = docSnap.data() as Settings;
        setSettings(data);
        setLoading(false);

        if (data.brandName) {
          document.title = data.brandName;
        }

        const themeColorMeta = document.getElementById('theme-color');
        if (themeColorMeta) {
          themeColorMeta.setAttribute('content', data.primaryColor || '#865d39');
        }

        const glassColor = data.glassColor || 'rgba(255, 255, 255, 0.4)';
        const finalGlassColor = (glassColor.startsWith('#') && glassColor.length === 7) 
          ? `${glassColor}66` 
          : glassColor;
        document.documentElement.style.setProperty('--glass-color', finalGlassColor);

        if (data.textColor) {
          document.documentElement.style.setProperty('--text-color', data.textColor);
        }
      } else {
        // Se as configurações não existem (Firebase novo), vamos semear o banco com cautela
        try {
          console.log("Configurações não encontradas, semeando dados iniciais...");
          await setDoc(doc(db, 'configuracoes', 'geral'), settings);
          
          const catSnap = await getDocs(collection(db, 'categorias'));
          if (catSnap.empty && INITIAL_CATEGORIES.length > 0) {
            for (const cat of INITIAL_CATEGORIES) {
              await setDoc(doc(collection(db, 'categorias'), cat.id), cat);
            }
          }

          const prodSnap = await getDocs(collection(db, 'produtos'));
          if (prodSnap.empty && INITIAL_PRODUCTS.length > 0) {
            for (const prod of INITIAL_PRODUCTS) {
              await setDoc(doc(collection(db, 'produtos')), prod);
            }
          }
        } catch (error) {
          console.error("Erro crítico ao semear banco de dados:", error);
        } finally {
          setLoading(false);
        }
      }
    }, (error) => {
      console.error("Erro na conexão com Firebase:", error);
      clearTimeout(loadingTimeout);
      setLoading(false);
      toast.error("Erro ao conectar ao banco de dados. Verifique suas regras e internet.");
    });

    return () => {
      unsub();
      clearTimeout(loadingTimeout);
    };
  }, []);

  const glassColor = settings?.glassColor || 'rgba(255, 255, 255, 0.4)';
  const finalGlassColor = (glassColor.startsWith('#') && glassColor.length === 7) 
    ? `${glassColor}66` 
    : glassColor;

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#ffffff]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: settings?.primaryColor || '#865d39', borderTopColor: 'transparent' }} />
          <p className="text-[#4b5563] font-medium animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <Toaster position="top-center" richColors />
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url("${settings?.backgroundImage || DEFAULT_BACKGROUND}")` }}
      />
      
      <div 
        className="fixed inset-0 z-[-1] pointer-events-none" 
        style={{ 
          backgroundColor: finalGlassColor,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
      />

      <div className="relative z-0 flex flex-col min-h-screen">
        {isAdmin ? (
          <Admin settings={settings} setSettings={setSettings} setIsAdmin={setIsAdmin} />
        ) : (
          <Menu settings={settings} />
        )}
        <Footer />
      </div>
    </div>
  );
}
