import React, { useState } from 'react';
import { 
  Users, TrendingUp, ShieldAlert, BadgeInfo, CheckCircle, Search, 
  Settings, Award, HelpCircle, LayoutGrid, Rows, ChevronDown, 
  MapPin, RefreshCw, Zap, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { CopyTrader, PricePin, UserAccount } from '../types';
import { copyTradersList } from '../data';

interface CopyMarketplaceProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  pins: PricePin[];
  setPins: React.Dispatch<React.SetStateAction<PricePin[]>>;
  isDarkMode: boolean;
}

export default function CopyMarketplace({
  user,
  setUser,
  pins,
  setPins,
  isDarkMode
}: CopyMarketplaceProps) {
  const [filterUsesPins, setFilterUsesPins] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeCopiedTraderId, setActiveCopiedTraderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter copy traders
  const filteredTraders = copyTradersList.filter(trader => {
    const matchesSearch = trader.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPinsFilter = filterUsesPins ? trader.usesPinnedTargets : true;
    return matchesSearch && matchesPinsFilter;
  });

  // Import trader's pins straight to the user's active chart
  const copyTraderStrategy = (trader: CopyTrader) => {
    if (trader.sharedPins.length === 0) {
      alert(`${trader.username} currently does not have any active price targets pinned to import.`);
      return;
    }

    // Convert shared pins into user price pins
    const importedPins: PricePin[] = trader.sharedPins.map((p, i) => ({
      id: `imported-${trader.id}-${i}-${Date.now()}`,
      price: p.price,
      type: p.type,
      label: `${trader.username} : ${p.label}`,
      notes: p.notes,
      probabilityPercent: p.probabilityPercent,
      isAlertEnabled: p.isAlertEnabled,
      createdAt: new Date().toISOString()
    }));

    // Prevent duplicate bulk imports
    const alreadyCopied = pins.some(p => p.label.includes(trader.username));
    if (alreadyCopied) {
      alert(`You are already synchronizing price pinning coordinates with ${trader.username}.`);
      return;
    }

    setPins(prev => [...importedPins, ...prev]);
    setActiveCopiedTraderId(trader.id);

    // Increase user statistics / copy rating
    setToastMessage(`SUCCESS: Mirroring ${trader.username}. Imported ${trader.sharedPins.length} price target pins straight to your terminal chart!`);

    setTimeout(() => {
      setToastMessage(null);
    }, 6000);
  };

  return (
    <div id="copy-market-root" className="space-y-6 animate-fade-in">
      
      {/* Toast Reward */}
      {toastMessage && (
        <div id="copy-sync-toast" className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl bg-violet-600 text-white font-semibold flex items-center gap-3 shadow-2xl border border-violet-500 animate-bounce text-sm">
          <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-white hover:text-indigo-100 font-bold ml-2">✕</button>
        </div>
      )}

      {/* Header Info */}
      <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] bg-violet-500/10 text-violet-500 border border-violet-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
              SOCIAL PORTFOLIO SHARING
            </span>
            <h2 className={`text-xl md:text-2xl font-display font-semibold ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
              Master Copy Marketplace
            </h2>
            <p className="text-zinc-400 text-xs md:text-sm max-w-xl">
              Mirror experienced master traders instantly. Look for elite leaders who utilize our unique visual **Pinned Targets** to coordinate high-probability breakouts. Single-click to sync coordinates straight to your terminal.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-850 shrink-0">
            <BadgeInfo className="w-4 h-4 text-violet-500 ml-2" />
            <span className="text-[11px] font-mono text-zinc-400 pr-3">USES_TARGET_FILTER: active</span>
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Search Input bar */}
        <div className={`flex items-center border rounded-xl px-3 py-1.5 w-full md:w-80 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <Search className="w-4 h-4 text-zinc-500 shrink-0 mr-2" />
          <input
            id="trader-search"
            type="text"
            placeholder="Search verified master traders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-xs w-full text-white outline-none"
          />
        </div>

        {/* Sync check toggles */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-zinc-400">
            <input
              type="checkbox"
              id="filter-pins"
              checked={filterUsesPins}
              onChange={(e) => setFilterUsesPins(e.target.checked)}
              className="accent-violet-500 rounded"
            />
            <span>Show Only Traders Using Pinned Targets</span>
          </label>

          <span className="text-[11px] bg-zinc-800 px-2.5 py-1 rounded text-zinc-400">
            ({filteredTraders.length} matches)
          </span>
        </div>
      </div>

      {/* Traders Grid */}
      <div id="grid-traders" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTraders.map(trader => {
          const isCopied = activeCopiedTraderId === trader.id;
          return (
            <div 
              key={trader.id} 
              className={`p-5 rounded-2xl border flex flex-col justify-between min-h-[300px] transition-all hover:shadow-lg ${
                isDarkMode 
                  ? 'bg-zinc-900 border-zinc-800 hover:border-violet-500/40' 
                  : 'bg-white border-zinc-200 hover:border-violet-500/40'
              }`}
            >
              <div className="space-y-4">
                {/* Profile header block */}
                <div className="flex items-center gap-3">
                  <img src={trader.avatar} alt={trader.username} className="w-12 h-12 rounded-full ring-2 ring-violet-500/20 object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <h3 className={`text-sm font-bold flex items-center gap-1.5 ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                      {trader.username}
                      {trader.rank <= 3 && <Award className="w-4 h-4 text-amber-500 shrink-0" />}
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-mono">RANK #{trader.rank} MASTER</p>
                  </div>
                </div>

                {/* Key master metrics */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y dark:border-zinc-850 border-zinc-150 font-mono text-[11px]">
                  <div>
                    <span className="text-[9px] text-zinc-500 block uppercase font-mono">30d ROI</span>
                    <span className="font-bold text-emerald-500">+{trader.roi30d}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-500 block uppercase font-mono">Win Rate</span>
                    <span className="font-bold text-zinc-100">{trader.winRate}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-500 block uppercase font-mono">Est Risk</span>
                    <span className="font-bold text-amber-500">{trader.riskScore}/10</span>
                  </div>
                </div>

                {/* Connection Pinned Targets indicator */}
                {trader.usesPinnedTargets ? (
                  <div className="p-3.5 rounded-xl bg-violet-500/5 border border-violet-500/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-violet-400 font-semibold flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        USES DESIGN TARGETS ({trader.sharedPins.length} pins)
                      </span>
                      <span className="bg-emerald-500/15 text-emerald-500 px-1.5 py-0.5 rounded text-[9px] font-bold">ACCURATE</span>
                    </div>

                    <div className="space-y-1 block max-h-20 overflow-y-auto pr-1">
                      {trader.sharedPins.map((p, i) => (
                        <div key={i} className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                          <span className={p.type === 'buy' ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                            {p.type.toUpperCase()} @ ${p.price}
                          </span>
                          <span className="truncate max-w-[120px] text-zinc-500" title={p.notes}>{p.label} - {p.probabilityPercent}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-850 text-center text-[10px] text-zinc-500 font-medium">
                    Master scales trades primarily via blind API market triggers.
                  </div>
                )}
              </div>

              <div className="pt-5 flex items-center justify-between">
                <div className="space-y-0.5 text-xs">
                  <span className="text-zinc-500 uppercase block font-mono text-[9px]">AUM Escrowed</span>
                  <span className={`font-mono font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                    ${trader.aum.toLocaleString()}
                  </span>
                </div>

                <button
                  id={`sync-strategy-${trader.id}`}
                  onClick={() => copyTraderStrategy(trader)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl active:scale-95 transition-all flex items-center gap-1.5 shadow ${
                    isCopied
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 border border-zinc-700'
                      : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCopied ? 'animate-spin' : ''}`} />
                  {isCopied ? 'Mirroring' : 'Sync Pins Strategy'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
