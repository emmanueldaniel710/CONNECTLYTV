import React, { useState, useEffect } from 'react';
import { 
  Play, ShieldCheck, Flame, Coins, Clock, Sparkles, AlertCircle, 
  Tv, Volume2, VolumeX, CheckCircle, ChevronRight, Award, Trophy 
} from 'lucide-react';
import { VideoAd, UserAccount, Transaction } from '../types';
import { videoAdsList } from '../data';

interface AdWatcherProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  isDarkMode: boolean;
}

export default function AdWatcher({
  user,
  setUser,
  transactions,
  setTransactions,
  isDarkMode
}: AdWatcherProps) {
  const [activeAd, setActiveAd] = useState<VideoAd | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Ad watcher leaderboard
  const adLeaderboard = [
    { username: 'PinPilot_Max', count: 15, earned: 38.60 },
    { username: 'WhaleSniper', count: 14, earned: 32.40 },
    { username: 'CryptoRookie_99', count: 12, earned: 28.15 },
    { username: 'StackingSats_NoStop', count: 10, earned: 22.40 }
  ];

  // Ad playing timer
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isPlaying && timeLeft === 0) {
      clearInterval(interval);
      handleAdFinished();
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft]);

  const startAdStreaming = (ad: VideoAd) => {
    if (user.totalAdsWatchedToday >= 15) {
      alert("Attention: You have reached the maximum cap of 15 ads watched today. Caps reset at 00:00 UTC daily.");
      return;
    }
    setActiveAd(ad);
    setTimeLeft(ad.duration);
    setIsPlaying(true);
    setHasCompleted(false);
  };

  const handleAdFinished = () => {
    if (!activeAd) return;
    setIsPlaying(false);
    setHasCompleted(true);

    // Reward Credit
    const reward = activeAd.rewardAmount;
    
    setUser(prev => ({
      ...prev,
      spotBalance: prev.spotBalance + reward,
      todaysAdEarnings: prev.todaysAdEarnings + reward,
      totalAdsWatchedToday: prev.totalAdsWatchedToday + 1
    }));

    // Save transaction receipt
    const tx: Transaction = {
      id: `ad-reward-${Date.now()}`,
      type: 'AD_REWARD',
      amount: reward,
      asset: 'USDT',
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: `AD_ENGAGEMENT_${activeAd.id.toUpperCase()}`
    };

    setTransactions(prev => [tx, ...prev]);

    // Toast reward congratulation
    setToastMessage(`Congratulations! You earned $${reward.toFixed(2)} instantly in spot wallet from watching ${activeAd.advertiser}.`);
    
    // Auto clear toast
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const stopActiveAdFeed = () => {
    setIsPlaying(false);
    setActiveAd(null);
  };

  return (
    <div id="ads-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div id="ad-reward-toast" className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl bg-emerald-500 text-white font-semibold flex items-center gap-3 shadow-2xl border border-emerald-400 animate-bounce">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-white hover:text-emerald-100 font-bold ml-2">✕</button>
        </div>
      )}

      {/* Main Column: Active Ads stream selector (8 cols) */}
      <div id="ads-main" className="lg:col-span-8 space-y-6">
        
        {/* Ad Watch Instructions */}
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-805' : 'bg-white border-zinc-150'}`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                AD-SUPPORTED REVENUE ENGINE
              </span>
              <h2 className={`text-xl md:text-2xl font-display font-bold ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
                Watch Ads, Earn Fast Crypto
              </h2>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed max-w-xl">
                Earn steady micro-payments from verified global sponsors. View sponsor advertisements directly for 15-60s to trigger instant cash distributions credited straight to your Spot Balance.
              </p>
            </div>
            
            <div className="flex items-center gap-4 shrink-0 font-mono text-center">
              <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl relative">
                <span className="text-[10px] text-zinc-500 block">TODAY'S TALLY</span>
                <span className="text-base font-extrabold text-emerald-500">{user.totalAdsWatchedToday} / 15</span>
              </div>
              <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl">
                <span className="text-[10px] text-zinc-500 block">TOTAL REWARD</span>
                <span className="text-base font-extrabold text-amber-500">${user.todaysAdEarnings.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Daily limit gauge */}
          <div className="mt-5 space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-400">
              <span>Daily Limit Threshold (15 cap)</span>
              <span>{Math.round((user.totalAdsWatchedToday / 15) * 100)}% Consumed</span>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-full transition-all" style={{ width: `${(user.totalAdsWatchedToday / 15) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Dynamic Video Player Area */}
        {activeAd ? (
          <div id="video-player-container" className="p-5 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-850 pb-2.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="animate-pulse w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="font-semibold text-white">STREAMING SPONSOR AD: {activeAd.advertiser}</span>
              </div>
              <button 
                id="btn-close-ad" 
                onClick={stopActiveAdFeed} 
                className="text-zinc-500 hover:text-white"
                disabled={isPlaying} // lock escape during ad playback inside iframe environment
              >
                Cancel Stream
              </button>
            </div>

            {/* Video Player Display Screen */}
            <div className={`relative h-64 md:h-80 w-full rounded-xl overflow-hidden flex flex-col items-center justify-center border border-zinc-850 bg-gradient-to-br ${activeAd.bannerColor}`}>
              <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] z-0"></div>
              
              {/* Spinning visual loader corresponding to video content */}
              <div className="z-10 text-center space-y-3 px-6">
                {isPlaying ? (
                  <>
                    <Tv className="w-12 h-12 text-white mx-auto animate-pulse" />
                    <h3 className="text-lg font-display font-bold text-white tracking-widest">{activeAd.title}</h3>
                    <p className="text-zinc-300 text-xs uppercase font-mono tracking-wider max-w-sm mx-auto">
                      Authorized sponsored marketing broadcast active. Do not close browser.
                    </p>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-14 h-14 text-emerald-400 mx-auto" />
                    <h3 className="text-xl font-display font-semibold text-white">Authorized Complete!</h3>
                    <button 
                      id="btn-collect-claim" 
                      onClick={stopActiveAdFeed}
                      className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 font-bold text-white rounded-xl text-xs flex items-center gap-1.5 mx-auto"
                    >
                      Collect Reward <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Progress and indicators */}
              {isPlaying && (
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/85 to-transparent flex items-center justify-between z-10 text-xs">
                  <div className="flex items-center gap-3 text-white">
                    <button onClick={() => setIsMuted(!isMuted)} className="hover:text-amber-500">
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="font-mono text-sm">{timeLeft}s remaining</span>
                  </div>
                  <span className="font-semibold text-emerald-400 font-mono">CREDITING ON END: +${activeAd.rewardAmount.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Available list of ads to click */
          <div id="grid-ads-available" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoAdsList.map(ad => (
              <div 
                key={ad.id} 
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between min-h-[190px] ${
                  isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500 font-medium font-mono">{ad.advertiser}</span>
                    <span className="text-stone-400 font-mono bg-zinc-950 px-2 py-0.5 rounded text-[10px]">{ad.category}</span>
                  </div>
                  <h3 className={`text-sm font-display font-bold leading-snug line-clamp-2 ${isDarkMode ? 'text-zinc-200' : 'text-zinc-850'}`}>
                    {ad.title}
                  </h3>
                </div>

                <div className="pt-4 border-t border-dashed dark:border-zinc-855 border-zinc-150 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs text-zinc-400 font-mono">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{ad.duration}s</span>
                    </div>
                    <div className="flex items-center gap-0.5 text-xs text-emerald-500 font-bold font-mono">
                      <Coins className="w-3.5 h-3.5" />
                      <span>+${ad.rewardAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    id={`watch-${ad.id}`}
                    onClick={() => startAdStreaming(ad)}
                    className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg active:scale-95 transition-all flex items-center gap-1 shadow-sm"
                  >
                    <Play className="w-3 h-3 fill-white" /> Live Watch
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar: Leaderboard & Streaks (4 cols) */}
      <div id="ads-sidebar" className="lg:col-span-4 space-y-6">
        
        {/* Weekly Streak Bonus */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="flex items-center gap-3 border-b dark:border-zinc-855 border-zinc-150 pb-2.5 mb-3">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className={`text-sm font-display font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Weekly Ad Streak</h3>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[9px] font-semibold text-zinc-500">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
              const active = i < user.totalAdsWatchedToday;
              return (
                <div key={i} className="space-y-1.5">
                  <span>{day}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold border transition-all ${
                    active ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 'bg-transparent border-zinc-800 text-zinc-650'
                  }`}>
                    {active ? '⚡' : '-'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3.5 text-[10px] text-zinc-500 leading-normal border-t border-dashed border-zinc-800 mt-3 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
            <span>Maintain a 5-day streak of watching at least 5 ads/day to trigger a bonus $10.00 cash award!</span>
          </div>
        </div>

        {/* Global Competitors Leaderboard */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="flex items-center gap-3 border-b dark:border-zinc-855 border-zinc-150 pb-2.5 mb-3">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className={`text-sm font-display font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Top Ad Earners Today</h3>
          </div>

          <div className="space-y-2 text-xs">
            {adLeaderboard.map((leader, i) => (
              <div key={leader.username} className="flex items-center justify-between p-2 rounded-xl dark:bg-zinc-950 bg-zinc-50 border dark:border-zinc-855 border-zinc-150">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-zinc-500 text-[10px]">#{i + 1}</span>
                  <span className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>{leader.username}</span>
                </div>
                <div className="text-right font-mono text-[11px]">
                  <span className={`block font-bold text-emerald-500`}>+${leader.earned.toFixed(2)}</span>
                  <span className="text-[9px] text-zinc-500 block">{leader.count} ads watched</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
