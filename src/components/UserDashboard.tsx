import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, Eye, EyeOff, ShieldCheck, Zap, 
  ChevronRight, ArrowUpRight, Award, Plus, ArrowUp, ArrowDown, HelpCircle, 
  Flame, Percent, BarChart3, Clock, AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip 
} from 'recharts';
import { UserAccount, Transaction } from '../types';

interface UserDashboardProps {
  user: UserAccount;
  transactions: Transaction[];
  onNavigate: (tab: string) => void;
  onSelectSymbol: (symbol: string) => void;
  isDarkMode: boolean;
}

export default function UserDashboard({ 
  user, 
  transactions, 
  onNavigate, 
  onSelectSymbol,
  isDarkMode 
}: UserDashboardProps) {
  const [hideBalances, setHideBalances] = useState<boolean>(false);
  const [pnlTimeframe, setPnlTimeframe] = useState<'1D' | '7D' | '1M' | 'ALL'>('1M');
  const [liveBtcPrice, setLiveBtcPrice] = useState<number>(93450);
  const [liveEthPrice, setLiveEthPrice] = useState<number>(3450);
  const [liveSolPrice, setLiveSolPrice] = useState<number>(168.4);

  // Fluctuating ticker values on the dashboard list
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveBtcPrice(prev => prev + (Math.random() - 0.49) * 15);
      setLiveEthPrice(prev => prev + (Math.random() - 0.494) * 0.8);
      setLiveSolPrice(prev => prev + (Math.random() - 0.49) * 0.1);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const totalBalance = user.spotBalance + user.futuresBalance;

  // Recharts Data for Asset Allocation
  const assetData = [
    { name: 'USDT', value: user.spotBalance, color: '#10b981' },
    { name: 'BTC', value: 0, color: '#f59e0b' },
    { name: 'ETH', value: 0, color: '#6366f1' },
    { name: 'SOL', value: 0, color: '#d946ef' }
  ];

  // Adjust mock asset values if user has done some trading simulation
  const dynamicAssetData = assetData.map(asset => {
    if (asset.name === 'USDT') {
      return { ...asset, value: Math.max(0, user.spotBalance) };
    }
    return asset;
  });

  const totalAssetVal = dynamicAssetData.reduce((acc, curr) => acc + curr.value, 0);

  // Historic P&L timeline mockup chart
  const pnlData = {
    '1D': [
      { time: '00:00', balance: totalBalance - 15 },
      { time: '04:00', balance: totalBalance - 8 },
      { time: '08:00', balance: totalBalance + 4 },
      { time: '12:00', balance: totalBalance - 2 },
      { time: '16:00', balance: totalBalance + 12 },
      { time: '20:00', balance: totalBalance + 5 },
      { time: '24:00', balance: totalBalance }
    ],
    '7D': [
      { time: 'Mon', balance: totalBalance - 120 },
      { time: 'Tue', balance: totalBalance - 90 },
      { time: 'Wed', balance: totalBalance - 50 },
      { time: 'Thu', balance: totalBalance - 80 },
      { time: 'Fri', balance: totalBalance - 10 },
      { time: 'Sat', balance: totalBalance + 30 },
      { time: 'Sun', balance: totalBalance }
    ],
    '1M': [
      { time: 'Week 1', balance: user.isVerified ? 190 : 0 },
      { time: 'Week 2', balance: user.isVerified ? 200 : 0 },
      { time: 'Week 3', balance: totalBalance - 40 },
      { time: 'Week 4', balance: totalBalance }
    ],
    'ALL': [
      { time: 'Launch', balance: 0 },
      { time: 'Verify', balance: 200 },
      { time: 'ADS', balance: totalBalance - 25 },
      { time: 'Trade', balance: totalBalance }
    ]
  };

  const chartData = pnlData[pnlTimeframe];

  return (
    <div id="dashboard-container" className="space-y-6 animate-fade-in">
      {/* Upper Promo Banner if not verified */}
      {!user.isVerified && (
        <div id="bonus-banner" className="relative p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-indigo-700 text-white shadow-xl flex flex-col md:flex-row items-center justify-between overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-2xl -mr-20 -mt-20"></div>
          <div className="space-y-2 z-10">
            <span className="bg-emerald-500/30 text-emerald-25 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-400/40">VIP ONBOARDING WELCOME</span>
            <h2 className="text-2xl md:text-3xl font-display font-semibold tracking-tight">Claim Your Free $200 Instantly</h2>
            <p className="text-emerald-100 text-sm max-w-lg">Complete quick email registration and secure verification to qualify. Spot funds are credited instantly into your trading account.</p>
          </div>
          <button 
            id="btn-verify-claim" 
            onClick={() => onNavigate('settings')} 
            className="mt-4 md:mt-0 px-6 py-3 bg-white text-emerald-950 hover:bg-emerald-50 active:scale-95 transition-all text-sm font-semibold rounded-xl flex items-center gap-2 shadow-lg z-10 shrink-0"
          >
            Verify Email Now
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Grid containing Net Worth + Performance Chart */}
      <div id="grid-portfolio" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Balances Card */}
        <div id="balance-card" className={`lg:col-span-4 p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm flex flex-col justify-between h-full min-h-[340px]`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>ESTIMATED NET WORTH</span>
              <div className="flex items-center gap-2">
                <button 
                  id="btn-toggle-balance" 
                  onClick={() => setHideBalances(!hideBalances)} 
                  className={`p-1 rounded hover:bg-zinc-100 ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'text-zinc-500'}`}
                  title={hideBalances ? "Show balance" : "Hide balance"}
                >
                  {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <span className="flex items-center gap-1 bg-amber-500/10 text-amber-500 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20">
                  <Award className="w-3 h-3" />
                  VIP {user.vipTier}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className={`text-4xl font-display font-semibold tracking-tight ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
                  {hideBalances ? '••••••' : `$${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </span>
                <span className={`text-lg font-medium ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>USD</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="flex items-center gap-0.5 font-semibold text-emerald-500">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +${user.hasWelcomeBonus ? '200.00' : '0.00'} P&L
                </span>
                <span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>from launch</span>
              </div>
            </div>

            <div className="pt-4 border-t border-dashed border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className={isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}>Spot Balance</span>
                </div>
                <span className={`font-mono font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  {hideBalances ? '••••' : `$${user.spotBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-violet-500"></div>
                  <span className={isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}>Futures Collateral</span>
                </div>
                <span className={`font-mono font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  {hideBalances ? '••••' : `$${user.futuresBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-6">
            <button 
              id="dash-btn-deposit" 
              onClick={() => onNavigate('wallet')} 
              className="py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all text-xs text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" /> Deposit
            </button>
            <button 
              id="dash-btn-trade" 
              onClick={() => onNavigate('trade')} 
              className={`py-2.5 border hover:bg-zinc-50 active:scale-95 transition-all text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 ${isDarkMode ? 'border-zinc-850 text-white hover:bg-zinc-800' : 'border-zinc-200 text-zinc-800'}`}
            >
              <Zap className="w-4 h-4 text-amber-500" /> Start Trading
            </button>
          </div>
        </div>

        {/* Portfolio Trend Chart Card */}
        <div id="chart-wallet-trend" className={`lg:col-span-8 p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm flex flex-col justify-between h-full min-h-[340px]`}>
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-0.5">
              <span className={`text-[10px] uppercase tracking-wider font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>PERFORMANCE METRICS</span>
              <h3 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Balance Development</h3>
            </div>
            {/* Timeframe Controls */}
            <div className={`flex items-center gap-1 p-1 rounded-lg border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-zinc-100 border-zinc-200'}`}>
              {(['1D', '7D', '1M', 'ALL'] as const).map(time => (
                <button
                  key={time}
                  id={`btn-timeframe-${time}`}
                  onClick={() => setPnlTimeframe(time)}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded transition-all ${
                    pnlTimeframe === time 
                      ? (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-zinc-900 shadow-sm') 
                      : (isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800')
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts Area Chart */}
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  stroke={isDarkMode ? '#52525b' : '#a1a1aa'} 
                  fontSize={10} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke={isDarkMode ? '#52525b' : '#a1a1aa'} 
                  fontSize={10} 
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? '#1e1b4b' : '#ffffff', 
                    borderColor: isDarkMode ? '#3f3f46' : '#e4e4e7',
                    borderRadius: '8px',
                    color: isDarkMode ? '#fff' : '#000',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Balance']}
                />
                <Area 
                  type="monotone" 
                  dataKey="balance" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorBalance)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Institutional-grade escrow active
            </span>
            <span className="font-mono text-xs">SYS_ESCROW_VERIFIED: active</span>
          </div>
        </div>
      </div>

      {/* Row 2: Asset Allocation + Sentiment Gauge & Watchlist */}
      <div id="grid-allocation-watchlist" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Asset Allocation Pie */}
        <div id="asset-allocation-card" className={`lg:col-span-4 p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm flex flex-col justify-between min-h-[300px]`}>
          <div className="space-y-0.5 mb-2">
            <span className={`text-[10px] uppercase tracking-wider font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>COMPOSITION</span>
            <h3 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Holdings Breakdown</h3>
          </div>

          {totalAssetVal > 0 ? (
            <div className="flex flex-col items-center justify-center">
              <div className="h-44 w-full relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dynamicAssetData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {dynamicAssetData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Value']}
                      contentStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Value */}
                <div className="absolute text-center">
                  <span className={`text-[10px] block ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>SPOT WALLET</span>
                  <span className={`text-sm font-semibold font-mono ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                    ${user.spotBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {/* Legends */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 w-full pt-1">
                {dynamicAssetData.map((asset, i) => (
                  <div key={asset.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: asset.color }}></div>
                      <span className={isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}>{asset.name}</span>
                    </div>
                    <span className="font-mono font-medium text-zinc-500">
                      {totalAssetVal > 0 ? Math.round((asset.value / totalAssetVal) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-zinc-500 text-xs">
              No balances. Claim welcome bonus or deposit to see allocation.
            </div>
          )}
        </div>

        {/* Watchlist with slightly moving tickers */}
        <div id="watchlist-card" className={`lg:col-span-5 p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm min-h-[300px]`}>
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-0.5">
              <span className={`text-[10px] uppercase tracking-wider font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>INTELLIGENT WRITER</span>
              <h3 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Crypto Watchlist</h3>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>
              Live Feed
            </span>
          </div>

          <div className="space-y-2">
            {/* BTC */}
            <div 
              id="watch-btc"
              onClick={() => { onSelectSymbol('BTC/USDT'); onNavigate('trade'); }}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all hover:border-emerald-500/55 ${isDarkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-850' : 'bg-zinc-50 border-zinc-150 hover:bg-zinc-100'}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center font-display font-bold text-amber-500">
                  ₿
                </div>
                <div>
                  <h4 className={`text-xs font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-850'}`}>Bitcoin</h4>
                  <p className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>BTC/USDT</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-xs font-mono font-semibold block ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                  ${liveBtcPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] font-semibold text-emerald-500 flex items-center justify-end gap-0.5">
                  <TrendingUp className="w-2.5 h-2.5" /> +3.42%
                </span>
              </div>
            </div>

            {/* ETH */}
            <div 
              id="watch-eth"
              onClick={() => { onSelectSymbol('ETH/USDT'); onNavigate('trade'); }}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all hover:border-emerald-500/55 ${isDarkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-850' : 'bg-zinc-50 border-zinc-150 hover:bg-zinc-100'}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-display font-bold text-indigo-500">
                  Ξ
                </div>
                <div>
                  <h4 className={`text-xs font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-850'}`}>Ethereum</h4>
                  <p className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>ETH/USDT</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-xs font-mono font-semibold block ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                  ${liveEthPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] font-semibold text-emerald-500 flex items-center justify-end gap-0.5">
                  <TrendingUp className="w-2.5 h-2.5" /> +1.85%
                </span>
              </div>
            </div>

            {/* SOL */}
            <div 
              id="watch-sol"
              onClick={() => { onSelectSymbol('SOL/USDT'); onNavigate('trade'); }}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all hover:border-emerald-500/55 ${isDarkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-850' : 'bg-zinc-50 border-zinc-150 hover:bg-zinc-100'}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center font-display font-bold text-fuchsia-500">
                  S
                </div>
                <div>
                  <h4 className={`text-xs font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-850'}`}>Solana</h4>
                  <p className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>SOL/USDT</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-xs font-mono font-semibold block ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                  ${liveSolPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] font-semibold text-emerald-500 flex items-center justify-end gap-0.5">
                  <TrendingUp className="w-2.5 h-2.5" /> +5.12%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sentiment Widget & Risk Gauge */}
        <div id="sentiment-risk-card" className={`lg:col-span-3 p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm min-h-[300px] flex flex-col justify-between`}>
          <div className="space-y-4">
            <div className="space-y-0.5">
              <span className={`text-[10px] uppercase tracking-wider font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>MARKET MOOD</span>
              <h3 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Fear & Greed Index</h3>
            </div>

            {/* Circular Gauge visual representation */}
            <div className="relative flex items-center justify-center py-2">
              <svg className="w-28 h-18" viewBox="0 0 100 50">
                {/* Arc tracks */}
                <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#e4e4e7" strokeWidth="10" strokeLinecap="round" className="dark:stroke-zinc-800" />
                <path d="M10,50 A40,40 0 0,1 68,20" fill="none" stroke="url(#greedGradient)" strokeWidth="11" strokeLinecap="round" />
                
                {/* Pointer Node */}
                <circle cx="68" cy="20" r="4" fill="#059669" />
                
                <defs>
                  <linearGradient id="greedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              
              <div className="absolute text-center bottom-2">
                <span className="text-xl font-display font-extrabold text-emerald-500">76</span>
                <span className={`text-[10px] block font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>EXTREME GREED</span>
              </div>
            </div>

            {/* Minor stats */}
            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px]">
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>Bitcoin Dominance:</span>
                <span className={`font-mono font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>58.4%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>24h Global Volume:</span>
                <span className={`font-mono font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>$84.2B</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-2.5 rounded-xl border border-dashed border-amber-500/25 bg-amber-500/5 text-[10px] text-amber-500 flex items-start gap-1.5 leading-relaxed">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>Trading cryptocurrency assets involves substantial leverage risk. Play/practice responsibly.</span>
          </div>
        </div>
      </div>

      {/* Row 3: Recent Activity Ledger */}
      <div id="activity-ledger-card" className={`p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm`}>
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-0.5">
            <span className={`text-[10px] uppercase tracking-wider font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>AUDITING</span>
            <h3 className={`text-base font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Recent Transactions</h3>
          </div>
          <button 
            id="dash-btn-wallet-ledger" 
            onClick={() => onNavigate('wallet')} 
            className={`text-xs hover:underline flex items-center gap-0.5 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}
          >
            Manage Wallet <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b ${isDarkMode ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'} uppercase font-mono`}>
                <th className="pb-2.5 font-medium">Tx Type</th>
                <th className="pb-2.5 font-medium">Asset</th>
                <th className="pb-2.5 font-medium">Amount</th>
                <th className="pb-2.5 font-medium">Trigger Date</th>
                <th className="pb-2.5 font-medium">Receipt/Hash</th>
                <th className="pb-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {transactions.length > 0 ? (
                transactions.slice(0, 5).map(tx => (
                  <tr key={tx.id} className={isDarkMode ? 'text-zinc-300' : 'text-zinc-750'}>
                    <td className="py-3 font-semibold flex items-center gap-2">
                      {tx.type === 'WELCOME_BONUS' && <span className="text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">BONUS</span>}
                      {tx.type === 'AD_REWARD' && <span className="text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">REWARD</span>}
                      {tx.type === 'DEPOSIT' && <span className="text-blue-500 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">DEPOSIT</span>}
                      {tx.type === 'WITHDRAWAL' && <span className="text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">WITHDRAW</span>}
                      {tx.type === 'TRADE_PROFIT' && <span className="text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">GAIN</span>}
                      {tx.type === 'TRADE_LOSS' && <span className="text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-mono">LOSS</span>}
                      {tx.type.replace('_', ' ')}
                    </td>
                    <td className="py-3 font-mono font-medium">{tx.asset}</td>
                    <td className={`py-3 font-mono font-semibold ${
                      tx.type.includes('PROFIT') || tx.type === 'WELCOME_BONUS' || tx.type === 'AD_REWARD' || tx.type === 'DEPOSIT'
                        ? 'text-emerald-500' 
                        : tx.type === 'TRADE_LOSS' || tx.type === 'WITHDRAWAL' ? 'text-rose-500' : ''
                    }`}>
                      {tx.type.includes('PROFIT') || tx.type === 'WELCOME_BONUS' || tx.type === 'AD_REWARD' || tx.type === 'DEPOSIT' ? '+' : '-'}
                      ${tx.amount.toFixed(2)}
                    </td>
                    <td className="py-3 text-zinc-500">{new Date(tx.timestamp).toLocaleString()}</td>
                    <td className="py-3 font-mono text-zinc-500 text-[10px] truncate max-w-[120px]">{tx.txHash || 'N/A'}</td>
                    <td className="py-3 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        tx.status === 'COMPLETED' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-zinc-500 text-xs">
                    No transactions yet. Complete verification to collect your $200 award!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
