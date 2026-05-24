/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Tv, Users, Wallet, BookOpen, Settings, Sun, Moon, 
  HelpCircle, Menu, X, Gift, Sparkles, LogIn, BadgeInfo, Play,
  Zap, ArrowUpRight, TrendingUp, ShieldCheck
} from 'lucide-react';
import { UserAccount, PricePin, Position, Transaction } from './types';
import UserDashboard from './components/UserDashboard';
import TradingTerminal from './components/TradingTerminal';
import AdWatcher from './components/AdWatcher';
import CopyMarketplace from './components/CopyMarketplace';
import WalletHub from './components/WalletHub';
import EducationAcademy from './components/EducationAcademy';
import SettingsAndSecurity from './components/SettingsAndSecurity';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Login Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [typedUsername, setTypedUsername] = useState<string>('emmanuel_prince');
  const [typedEmail, setTypedEmail] = useState<string>('emmanueldanielprince837@gmail.com');

  // Authenticated User State Initializer
  const [user, setUser] = useState<UserAccount>({
    username: 'emmanuel_prince',
    email: 'emmanueldanielprince837@gmail.com',
    isVerified: true, // Login page completes verification automatically
    hasWelcomeBonus: true,
    spotBalance: 200.00,    // Starts with exactly $200 as requested!
    futuresBalance: 0.00,
    referralsCount: 3,
    referralsEarnings: 225.00,
    totalAdsWatchedToday: 4,
    todaysAdEarnings: 8.25,
    antiPhishingCode: 'CONN_SEC_777',
    is2FAEnabled: false,
    vipTier: 1,
    referralCode: 'EMMANUEL77'
  });

  // Global Price pins State
  const [pins, setPins] = useState<PricePin[]>([
    {
      id: 'pin-init-1',
      price: 92450,
      type: 'buy',
      label: 'Fib Golden Pocket Accumulation',
      notes: 'Strong daily EMA support and buy liquidity sits here',
      probabilityPercent: 92,
      isAlertEnabled: true,
      createdAt: new Date().toISOString()
    },
    {
      id: 'pin-init-2',
      price: 94800,
      type: 'sell',
      label: 'Resistance Range High',
      notes: 'Heavy taker blocks order walls sit on exchanges',
      probabilityPercent: 78,
      isAlertEnabled: false,
      createdAt: new Date().toISOString()
    }
  ]);

  // Leveraged Active Positions State
  const [positions, setPositions] = useState<Position[]>([
    {
      id: 'pos-init-active',
      symbol: 'BTC/USDT',
      side: 'LONG',
      entryPrice: 93100,
      leverage: 20,
      quantity: 0.08,
      marginMode: 'isolated',
      tpPrice: 94800,
      slPrice: 91800,
      pnl: 28,
      pnlPercentage: 6.01,
      isOpen: true
    }
  ]);

  // Shared Transaction History Ledger
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx-prep-1',
      type: 'DEPOSIT',
      amount: 75.00,
      asset: 'USDT',
      timestamp: '2026-05-24 11:22',
      status: 'COMPLETED',
      txHash: 'INITIAL_FUTURES_MARGIN_PRELOAD'
    },
    {
      id: 'tx-prep-2',
      type: 'AD_REWARD',
      amount: 4.25,
      asset: 'USDT',
      timestamp: '2026-05-24 10:45',
      status: 'COMPLETED',
      txHash: 'SPONSOR_WATCH_2_COMPLETED'
    }
  ]);

  // Active Page view switcher
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC/USDT');

  // Interactive Onboarding Coach Overlay state
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(true);
  const [onboardingStep, setOnboardingStep] = useState<number>(1);

  // Mobile drawer panel state
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Auto theme synchronization
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle onboarding skip or complete
  const handleOnboardingComplete = () => {
    setOnboardingOpen(false);
  };

  const handleOnboardingNext = () => {
    if (onboardingStep < 3) {
      setOnboardingStep(prev => prev + 1);
    } else {
      handleOnboardingComplete();
    }
  };

  const syncSymbolFromDashboard = (sym: string) => {
    setSelectedSymbol(sym);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(prev => ({
      ...prev,
      username: typedUsername || 'emmanuel_prince',
      email: typedEmail || 'emmanueldanielprince837@gmail.com',
      spotBalance: 200.00,
      futuresBalance: 0.00,
      isVerified: true,
      hasWelcomeBonus: true,
    }));
    setIsLoggedIn(true);
  };

  if (!isLoggedIn) {
    return (
      <div id="login-container" className={`min-h-screen flex items-center justify-center p-4 transition-all ${isDarkMode ? 'bg-[#07090E] text-[#cbd5e1]' : 'bg-[#f4f4f5] text-[#09090b]'}`}>
        <div className={`max-w-md w-full rounded-2xl border p-8 space-y-6 shadow-2xl transition-all ${isDarkMode ? 'bg-zinc-100 border-zinc-200' : 'bg-white border-zinc-200'}`}>
          
          {/* Main login header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-500/10 mb-2">
              <Zap className="fill-emerald-500 stroke-none w-8 h-8 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-display font-black tracking-tight uppercase">
              KONNECTLY PARTNER
            </h1>
            <p className="text-xs text-zinc-400 font-mono">
              TradingView Cloud API Secure Gateway
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider block mb-1.5 text-zinc-400">
                Email Address
              </label>
              <input
                type="email"
                required
                id="login-email-input"
                placeholder="email@example.com"
                value={typedEmail}
                onChange={(e) => setTypedEmail(e.target.value)}
                className={`w-full p-3 rounded-xl border font-mono text-sm outline-none transition-all ${
                  isDarkMode 
                    ? 'bg-zinc-150 border-zinc-200 text-white focus:border-emerald-500' 
                    : 'bg-zinc-50 border-zinc-200 text-zinc-900 focus:border-emerald-500'
                }`}
              />
            </div>

            <div>
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider block mb-1.5 text-zinc-400">
                Trader Username
              </label>
              <input
                type="text"
                required
                id="login-username-input"
                placeholder="e.g. emmanuel_prince"
                value={typedUsername}
                onChange={(e) => setTypedUsername(e.target.value)}
                className={`w-full p-3 rounded-xl border font-mono text-sm outline-none transition-all ${
                  isDarkMode 
                    ? 'bg-zinc-150 border-zinc-200 text-white focus:border-emerald-500' 
                    : 'bg-zinc-50 border-zinc-200 text-zinc-900 focus:border-emerald-500'
                }`}
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-login-submit"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all text-white font-extrabold uppercase text-xs tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
              >
                <LogIn className="w-4 h-4" />
                Connect Trader Account & Credit $200
              </button>
            </div>
          </form>

          {/* Secure details disclaimer */}
          <div className="text-center text-[10.5px] leading-relaxed text-zinc-500 pt-1 border-t border-dashed dark:border-zinc-805 border-zinc-150">
            <span className="font-bold flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> End-to-End Encrypted Session
            </span>
            <span>By entering, you instantly authorize sandbox execution with a static $200 Spot Balance budget. No real capital deposits are requested.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="application-container" className={`min-h-screen transition-all ${isDarkMode ? 'bg-[#07090E] text-slate-300' : 'bg-[#f4f4f5] text-[#09090b]'}`}>
      
      {/* Onboarding Tour Coach Card */}
      {onboardingOpen && (
        <div id="onboarding-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="card max-w-md w-full bg-zinc-900 border border-zinc-800 p-6 rounded-2xl text-white space-y-4 shadow-2xl relative">
            <button 
              id="skip-onboarding" 
              onClick={handleOnboardingComplete} 
              className="absolute top-4 right-4 text-xs text-zinc-500 hover:text-white"
            >
              Skip Intro ✕
            </button>

            <div className="space-y-1.5 pt-2">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-violet-500 bg-violet-500/15 px-2 py-0.5 rounded-full border border-violet-500/10">
                PRO-LEVEL TRADER ONBOARDING
              </span>
              <h2 className="text-xl font-display font-bold text-white leading-tight">Konnectly Tour – Step {onboardingStep}/3</h2>
            </div>

            {onboardingStep === 1 && (
              <div className="space-y-3 font-normal">
                <p className="text-sm text-zinc-300 leading-relaxed">
                  <strong>🎨 1-Click Price Pinning:</strong> Mapping indicators has never been simpler. Double-click anywhere on the canvas chart inside our **Terminal** to drop green (buy targets) or red (sell targets) pins.
                </p>
                <p className="text-xs text-zinc-500">
                  Pins hold descriptive labels, custom confidence ratings, automated alerts, and provide 1-click fills directly to the order ticket.
                </p>
              </div>
            )}

            {onboardingStep === 2 && (
              <div className="space-y-3 font-normal">
                <p className="text-sm text-zinc-300 leading-relaxed">
                  <strong>📺 Earn Up to $40 Daily watching sponsor clips:</strong> Access our specialized **Earn** panel to watch short sponsor videos (15-60s each) for instant Spot payouts ($0.50-$3.50 per ad!).
                </p>
                <p className="text-xs text-zinc-500">
                  These funds can be immediately used to construct leveraged trades, or transferred between Spot balances and Margin collateral.
                </p>
              </div>
            )}

            {onboardingStep === 3 && (
              <div className="space-y-3 font-normal">
                <p className="text-sm text-zinc-300 leading-relaxed">
                  <strong>🎁 Collect Your Instant $200 Welcome Gift:</strong> Every new user qualifies for $200 instantly upon verifying registration email.
                </p>
                <p className="text-xs text-zinc-500">
                  Head straight over to the **Security & Settings** tab, input any verification confirmation parameters (e.g., mail codes) to immediately credit your balance and fund your trading terminal.
                </p>
              </div>
            )}

            <div className="pt-4 flex items-center justify-between border-t border-zinc-855 mt-3">
              <div className="flex gap-1.5">
                {[1, 2, 3].map(s => (
                  <div key={s} className={`w-1.5 h-1.5 rounded-full ${onboardingStep === s ? 'bg-violet-500' : 'bg-zinc-800'}`}></div>
                ))}
              </div>

              <button
                id="btn-onboarding-action"
                onClick={handleOnboardingNext}
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 active:scale-95 transition-all"
              >
                {onboardingStep === 3 ? "Launch Dashboard" : "Browse Next"}
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Framework Top Bar */}
      <header id="primary-app-header" className={`sticky top-0 z-40 border-b transition-all ${isDarkMode ? 'bg-zinc-950/80 border-zinc-900 backdrop-blur' : 'bg-white/80 border-zinc-200 backdrop-blur'}`}>
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          
          {/* Logo Name */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className="flex items-center gap-2 font-display text-xl font-black tracking-tighter text-emerald-500"
            >
              <Zap className="fill-emerald-500 stroke-none w-6 h-6 animate-pulse" />
              <span className={`tracking-tight font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>KONNECTLY</span>
            </button>
            <div className={`hidden sm:flex text-[10px] font-bold px-2 py-0.5 rounded leading-normal border text-emerald-500 border-emerald-500/20 bg-emerald-500/5`}>
              BETA TERMINAL
            </div>
          </div>

          {/* Desktop Navigation Anchors */}
          <nav id="desktop-navbar" className="hidden md:flex items-center gap-1.5 text-xs font-semibold">
            <button 
              id="nv-dash" 
              onClick={() => setActiveTab('dashboard')} 
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'dashboard' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Dashboard
            </button>
            <button 
              id="nv-trade" 
              onClick={() => setActiveTab('trade')} 
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'trade' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Terminal Trade
            </button>
            <button 
              id="nv-earn" 
              onClick={() => setActiveTab('earn')} 
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1 ${activeTab === 'earn' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Earn Ads <span className="bg-amber-500/10 text-amber-500 text-[9px] px-1.5 py-0.5 rounded font-black">$40/D</span>
            </button>
            <button 
              id="nv-copy" 
              onClick={() => setActiveTab('copy')} 
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'copy' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Copy Marketplace
            </button>
            <button 
              id="nv-wallet" 
              onClick={() => setActiveTab('wallet')} 
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'wallet' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Wallet Hub
            </button>
            <button 
              id="nv-academy" 
              onClick={() => setActiveTab('academy')} 
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'academy' ? (isDarkMode ? 'bg-zinc-900 text-emerald-400' : 'bg-zinc-100 text-zinc-950') : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Academy
            </button>
          </nav>

          {/* User profile & interactive switches */}
          <div className="flex items-center gap-3">
            {/* Direct claim indicator warning */}
            {!user.isVerified && (
              <button
                id="header-gift"
                onClick={() => setActiveTab('settings')}
                className="p-2 rounded-xl bg-orange-500/10 text-orange-500 hover:bg-orange-500/15 select-none relative animate-pulse flex items-center gap-1.5 text-xs font-bold"
                title="Claim Welcome Bonus"
              >
                <Gift className="w-4 h-4" />
                <span className="hidden sm:inline">Claim $200</span>
              </button>
            )}

            {/* Wallet Quick Balance badge */}
            <div className="hidden sm:flex flex-col text-right text-xs font-mono">
              <span className="text-zinc-500 text-[10px] block">TOTAL SPOT</span>
              <span className="font-extrabold text-[#10b981]">${user.spotBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>

            {/* Dark & light modes switcher */}
            <button
              id="theme-toggler"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-xl border hover:bg-zinc-100 ${isDarkMode ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-400' : 'border-zinc-200 text-zinc-650'}`}
              title="Toggle theme mode"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Config drawer buttons switcher */}
            <button
              id="btn-settings-header"
              onClick={() => setActiveTab('settings')}
              className={`p-2 rounded-xl border hover:bg-zinc-100 ${activeTab === 'settings' ? 'border-emerald-500 bg-emerald-550/10 text-emerald-500' : (isDarkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-650')}`}
              title="Security Settings"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>

            {/* Mobile Nav Button Drawer toggler */}
            <button
              id="mobile-drawer-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl border md:hidden ${isDarkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-650'}`}
            >
              {mobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu Layer */}
      {mobileMenuOpen && (
        <div id="mobile-navigation-drawer" className="md:hidden fixed inset-x-0 top-16 z-35 bg-zinc-950 border-b border-zinc-850 p-4 space-y-3 animate-fade-in text-xs font-bold text-white shadow-2xl">
          <button 
            id="mob-dash" 
            onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2"
          >
            <BarChart3 className="w-4.5 h-4.5 text-zinc-400" /> Dashboard Analytics
          </button>
          <button 
            id="mob-trade" 
            onClick={() => { setActiveTab('trade'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2"
          >
            <Zap className="w-4.5 h-4.5 text-amber-500" /> Terminal Trade (Canvas & Pins)
          </button>
          <button 
            id="mob-earn" 
            onClick={() => { setActiveTab('earn'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2 justify-between"
          >
            <span className="flex items-center gap-2">
              <Tv className="w-4.5 h-4.5 text-zinc-400" /> Watch Ads to Earn
            </span>
            <span className="bg-amber-500/10 text-amber-500 text-[10px] px-1.5 py-0.5 rounded font-black">$40/D Max</span>
          </button>
          <button 
            id="mob-copy" 
            onClick={() => { setActiveTab('copy'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2"
          >
            <Users className="w-4.5 h-4.5 text-zinc-400" /> Copy marketplace
          </button>
          <button 
            id="mob-wallet" 
            onClick={() => { setActiveTab('wallet'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2"
          >
            <Wallet className="w-4.5 h-4.5 text-zinc-400" /> Wallet Hub (Simulator)
          </button>
          <button 
            id="mob-academy" 
            onClick={() => { setActiveTab('academy'); setMobileMenuOpen(false); }}
            className="w-full text-left p-3.5 bg-zinc-900 rounded-xl flex items-center gap-2"
          >
            <BookOpen className="w-4.5 h-4.5 text-zinc-400" /> Learning Academy
          </button>
        </div>
      )}

      {/* Main Core View Router Area */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <UserDashboard
            user={user}
            transactions={transactions}
            onNavigate={setActiveTab}
            onSelectSymbol={syncSymbolFromDashboard}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'trade' && (
          <TradingTerminal
            user={user}
            setUser={setUser}
            selectedSymbol={selectedSymbol}
            setSelectedSymbol={setSelectedSymbol}
            pins={pins}
            setPins={setPins}
            positions={positions}
            setPositions={setPositions}
            transactions={transactions}
            setTransactions={setTransactions}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'earn' && (
          <AdWatcher
            user={user}
            setUser={setUser}
            transactions={transactions}
            setTransactions={setTransactions}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'copy' && (
          <CopyMarketplace
            user={user}
            setUser={setUser}
            pins={pins}
            setPins={setPins}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletHub
            user={user}
            setUser={setUser}
            transactions={transactions}
            setTransactions={setTransactions}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'academy' && (
          <EducationAcademy
            user={user}
            setUser={setUser}
            transactions={transactions}
            setTransactions={setTransactions}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsAndSecurity
            user={user}
            setUser={setUser}
            transactions={transactions}
            setTransactions={setTransactions}
            isDarkMode={isDarkMode}
          />
        )}
      </main>

      {/* Responsive unified footer */}
      <footer id="app-footer" className={`py-8 text-center text-xs mt-12 border-t font-mono leading-relaxed transition-all ${
        isDarkMode ? 'bg-zinc-950/60 text-zinc-500 border-zinc-900' : 'bg-zinc-50 text-zinc-400 border-zinc-200'
      }`}>
        <p>© 2026 Konnectly Technologies Inc. All simulated transactions are executed on isolated sandbox ledgers.</p>
      </footer>
    </div>
  );
}

