/** Dream Condo Tycoon - Main Page */

'use client';

import React, { useEffect, useState, Suspense, Component, ErrorInfo, ReactNode } from 'react';
import { GameScene } from '@/game/scenes/GameScene';
import { GameHUD } from '@/components/GameHUD';
import { SidePanel } from '@/components/SidePanel';
import { useGameStore } from '@/game/systems/store';

// Error Boundary for GameScene
class GameErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('GameScene error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GameSceneWrapper() {
  const errorFallback = (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 p-8">
      <div className="text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl text-red-400 mb-2">Errore nel caricamento del gioco</h2>
        <div id="error-details" className="text-slate-400 mb-4 font-mono text-sm bg-slate-900 p-4 rounded-lg text-left max-w-md mx-auto">
          Controlla la console del browser (F12) per dettagli
        </div>
        <div className="flex gap-2 justify-center flex-wrap">
          <button 
            onClick={() => {
              if (typeof window !== 'undefined') {
                localStorage.removeItem('dream-condo-save');
              }
              window.location.reload();
            }}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg transition"
          >
            🔄 Reset + Ricarica
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition"
          >
            Solo Ricarica
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <GameErrorBoundary fallback={errorFallback}>
      <Suspense fallback={
        <div className="w-full h-full flex items-center justify-center bg-slate-950">
          <div className="text-center">
            <div className="text-4xl mb-4">🏢</div>
            <p className="text-slate-400">Caricamento Dream Condo Tycoon...</p>
          </div>
        </div>
      }>
        <GameScene />
      </Suspense>
    </GameErrorBoundary>
  );
}

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // SW registration failed, but app still works
      });
    }
  }, []);
  
  if (!mounted) {
    return (
      <div className="w-full h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏢</div>
          <p className="text-slate-400">Inizializzazione...</p>
        </div>
      </div>
    );
  }
  
  const storeErrorFallback = (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 p-8">
      <div className="text-center">
        <div className="text-4xl mb-4">💾</div>
        <h2 className="text-xl text-yellow-400 mb-2">Dati salvataggio corrotti</h2>
        <p className="text-slate-400 mb-4">Il salvataggio locale sembra danneggiato.</p>
        <button 
          onClick={() => {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('dream-condo-save');
            }
            window.location.reload();
          }}
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg transition"
        >
          🔄 Cancella salvataggio e ricarica
        </button>
      </div>
    </div>
  );
  
  return (
    <StoreErrorBoundary fallback={storeErrorFallback}>
      <div className="relative w-full h-screen overflow-hidden bg-slate-950">
        {/* Main Game Canvas */}
        <GameSceneWrapper />
      
      {/* HUD Top */}
      <GameHUD />
      
      {/* Side Panel */}
      <SidePanel
        onResetGame={() => {
          useGameStore.getState().resetGame();
          // Clear localStorage as well
          if (typeof window !== 'undefined') {
            localStorage.removeItem('dream-condo-save');
          }
          window.location.reload();
        }}
      />
      
      {/* Mobile Controls Hint */}
      <div className="fixed bottom-4 right-4 z-10 hidden md:block bg-slate-900/80 backdrop-blur px-3 py-2 rounded-lg border border-slate-700 text-xs text-slate-400">
        🖱️ Click: Seleziona | 🖱️+Alt/Click Centrale: Sposta | 🖱️ Rotella: Zoom | Touch: Pinch+Drag
      </div>
      
      {/* Mobile Touch Controls */}
      <div className="fixed bottom-4 left-4 right-4 z-10 md:hidden flex flex-col items-center gap-2 pointer-events-none">
        <div className="bg-slate-900/80 backdrop-blur px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 text-center pointer-events-auto">
          Touch: Drag per muoversi · Pinch per zoom · Tap per selezionare
        </div>
        <div className="flex gap-2 pointer-events-auto">
          <button className="px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm" onClick={() => useGameStore.getState().nextDay()}>
            🌙 Giorno Successivo
          </button>
          <button className="px-3 py-2 bg-green-600 border border-green-500 rounded-lg text-white text-sm" onClick={() => useGameStore.getState().collectRent()}>
            💵 Incassa
          </button>
        </div>
      </div>
      
      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  </StoreErrorBoundary>
);
}

// Store Hydration Error Boundary
class StoreErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Store hydration error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// PWA Install Prompt Component
function PWAInstallPrompt() {
  const [showPrompt, setShowPrompt] = React.useState(false);
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  
  React.useEffect(() => {
    const handler = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show after 30 seconds of play
      setTimeout(() => setShowPrompt(true), 30000);
    };
    
    window.addEventListener('beforeinstallprompt', handler as EventListener);
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handler as EventListener);
    };
  }, []);
  
  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowPrompt(false);
      setDeferredPrompt(null);
    }
  };
  
  if (!showPrompt || !deferredPrompt) return null;
  
  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:bottom-20 md:w-80 z-30 pointer-events-auto">
      <div className="bg-slate-900/95 border border-blue-500/50 rounded-lg p-4 shadow-xl animate-slide-in">
        <div className="flex items-start gap-3">
          <div className="text-3xl">📱</div>
          <div className="flex-1">
            <h4 className="text-white font-medium">Installa Dream Condo</h4>
            <p className="text-slate-400 text-sm mt-1">Gioca offline, accesso rapido dalla home screen, notifiche eventi</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={handleInstall}
            className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition"
          >
            Installa
          </button>
          <button
            onClick={() => setShowPrompt(false)}
            className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition"
          >
            Dopo
          </button>
        </div>
      </div>
    </div>
  );
}

// Type for beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}