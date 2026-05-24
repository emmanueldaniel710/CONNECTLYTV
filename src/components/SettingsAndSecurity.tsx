import React, { useState } from 'react';
import { 
  ShieldCheck, Smartphone, Key, KeyRound, AlertCircle, Copy, Check,
  Users, Award, Gift, Eye, EyeOff, ShieldAlert, Sparkles, RefreshCw
} from 'lucide-react';
import { UserAccount, Transaction } from '../types';

interface SettingsAndSecurityProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  isDarkMode: boolean;
}

export default function SettingsAndSecurity({
  user,
  setUser,
  transactions,
  setTransactions,
  isDarkMode
}: SettingsAndSecurityProps) {
  // Config states
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState<boolean>(false);
  const [tempAntiPhish, setTempAntiPhish] = useState<string>(user.antiPhishingCode);
  const [authTogglerLoading, setAuthTogglerLoading] = useState<boolean>(false);

  // Referral lists
  const referralLeaderboard = [
    { rank: 1, name: 'TradingKing_XP', count: 142, earned: 10650 },
    { rank: 2, name: 'WhaleHunter', count: 98, earned: 7350 },
    { rank: 3, name: 'PinPilot_Max', count: 74, earned: 5550 },
    { rank: 4, name: 'AlphaScalper_No1', count: 51, earned: 3825 }
  ];

  const auditHistory = [
    { date: '2026-05-24 13:02', ip: '194.223.49.12', device: 'Chrome / Windows (Current Sandbox)', status: 'Success' },
    { date: '2026-05-24 12:44', ip: '194.223.49.12', device: 'Chrome / Windows', status: 'Success' },
    { date: '2026-05-23 09:12', ip: '84.112.245.10', device: 'Safari / iPhone 15 Pro', status: 'Success' }
  ];

  // Callback to verify email and claim the $200 instantly
  const verifyEmailAndClaimBonus = (e: React.FormEvent) => {
    e.preventDefault();

    if (user.isVerified) {
      alert("Your account is already verified and bonus claimed!");
      return;
    }

    // Set verified, add $200, log transaction
    setUser(prev => ({
      ...prev,
      isVerified: true,
      hasWelcomeBonus: true,
      spotBalance: prev.spotBalance + 200
    }));

    // Record welcome bonus transaction
    const tx: Transaction = {
      id: `welcome-bonus-${Date.now()}`,
      type: 'WELCOME_BONUS',
      amount: 200,
      asset: 'USDT',
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: 'WELCOME_BONUS_VERIFICATION_CREDIT_SPOT'
    };

    setTransactions(prev => [tx, ...prev]);
    alert("SIGNUP MATCH COMPLETED! Instant welcome award of $200 was successfully added to your Spot balance ledger! Confetti has been launched.");
  };

  const copyReferralLink = () => {
    const link = `https://konnectly.com/signup?ref=${user.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopyStatus(true);
    setTimeout(() => setCopyStatus(false), 2000);
  };

  const toggleAuthProtectors = () => {
    setAuthTogglerLoading(true);
    setTimeout(() => {
      setUser(prev => ({
        ...prev,
        is2FAEnabled: !prev.is2FAEnabled
      }));
      setAuthTogglerLoading(false);
    }, 850);
  };

  const saveAntiPhishKey = () => {
    setUser(prev => ({
      ...prev,
      antiPhishingCode: tempAntiPhish
    }));
    alert(`Anti-phishing code successfully saved as: "${tempAntiPhish}". This code will accompany all official financial operations.`);
  };

  return (
    <div id="settings-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      
      {/* 200 welcome bonus card if unverified (full width equivalent) */}
      {!user.isVerified && (
        <div id="settings-verify-banner" className="lg:col-span-12 p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-indigo-700 text-white shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6 text-amber-300 animate-bounce" />
            <span className="text-xs uppercase font-bold tracking-widest bg-emerald-500/35 px-2.5 py-0.5 rounded-full">BONUS ON HOLD</span>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl md:text-2xl font-display font-semibold tracking-tight">Claim Your Free $200 Spot Balance Instantly</h2>
            <p className="text-emerald-100 text-xs md:text-sm">
              Your profile is currently unverified. Enter your email verification code or click the confirmation trigger below to instantly complete registration and credit your trading Spot wallet with the $200 reward.
            </p>
          </div>

          <form onSubmit={verifyEmailAndClaimBonus} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <input
              type="text"
              id="verification-code-input"
              placeholder="e.g. 123456 (or click Verify)"
              required
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              className="w-full sm:w-64 p-3 rounded-xl outline-none text-zinc-900 font-mono text-sm font-bold shadow-inner"
            />
            <button
              type="submit"
              id="verify-submit-action"
              className="w-full sm:w-auto px-6 py-3 bg-white text-emerald-950 font-bold hover:bg-emerald-50 active:scale-95 transition-all rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg"
            >
              Verify Profile & Credit $200
            </button>
          </form>
        </div>
      )}

      {/* Main Cybersecurity column: 2FA + anti phish + logs (8 cols) */}
      <div id="settings-main" className="lg:col-span-8 space-y-6">
        
        {/* Core Protection card */}
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="border-b dark:border-zinc-855 border-zinc-150 pb-3 mb-6">
            <h3 className={`text-base font-display font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Cybersecurity & Multi-Factor Auth</h3>
            <p className="text-xs text-zinc-400">Lock down your account with advanced cryptographic barriers.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google MFA toggle */}
            <div className="p-4 p-y-5 rounded-2xl bg-zinc-950 border border-zinc-850 flex flex-col justify-between min-h-[160px]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="text-violet-500 w-4 h-4" /> Google Authenticator 2FA
                  </span>
                  
                  <span className={`px-2 py-0.5 rounded text-[10px] ${
                    user.is2FAEnabled ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
                  }`}>
                    {user.is2FAEnabled ? 'ENABLED' : 'INACTIVE'}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 leading-relaxed font-normal">
                  Requires a 6-digit Google Auth code prior to performing withdrawals or changing sensitive profile credentials.
                </p>
              </div>

              <button
                type="button"
                id="toggle-2fa-action"
                onClick={toggleAuthProtectors}
                disabled={authTogglerLoading}
                className={`py-2 text-xs font-bold rounded-xl active:scale-95 transition-all text-white flex items-center justify-center gap-1.5 shadow ${
                  user.is2FAEnabled ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600'
                }`}
              >
                {authTogglerLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Aligning Secure Keys...
                  </>
                ) : (
                  user.is2FAEnabled ? 'De-activate Google 2FA' : 'Activate Google 2FA Protector'
                )}
              </button>
            </div>

            {/* Anti Phishing block */}
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-855 flex flex-col justify-between min-h-[160px]">
              <div className="space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-400">
                  <Key className="text-amber-500 w-4 h-4" /> Customized anti-phishing label
                </span>
                <p className="text-[10px] text-zinc-500 leading-normal font-normal">
                  Specify a unique alphanumeric code. Konnectly guarantees this label will accompany all system transfers to verify authenticity.
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  id="anti-phish-input"
                  value={tempAntiPhish}
                  onChange={(e) => setTempAntiPhish(e.target.value)}
                  className="w-full p-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg outline-none font-mono font-bold text-white shadow-inner"
                />
                <button
                  type="button"
                  id="save-phish-btn"
                  onClick={saveAntiPhishKey}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-750 text-white text-xs font-bold rounded-lg shrink-0 outline-none"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Logs History Audit */}
        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="border-b dark:border-zinc-855 border-zinc-150 pb-2 mb-4 flex items-center justify-between">
            <h3 className={`text-sm font-display font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Active Login Records</h3>
            <span className="text-[10px] text-zinc-500 font-mono">SYS_AUDITING: active</span>
          </div>

          <div className="space-y-2">
            {auditHistory.map((item, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between p-3 rounded-xl dark:bg-zinc-950 bg-zinc-50 border dark:border-zinc-855 border-zinc-150 text-xs">
                <div className="space-y-1">
                  <span className={`block font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>{item.device}</span>
                  <div className="flex gap-3 text-[10px] text-zinc-500">
                    <span className="font-mono">IP: {item.ip}</span>
                    <span>• {item.date}</span>
                  </div>
                </div>

                <span className="bg-emerald-500/15 text-emerald-500 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar: Referral program tracker & elite leaderboards (4 cols) */}
      <div id="settings-sidebar" className="lg:col-span-4 space-y-6">
        
        {/* Referral core program */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} space-y-4`}>
          <div className="flex items-center gap-2.5 border-b dark:border-zinc-855 border-zinc-150 pb-2">
            <Users className="w-5 h-5 text-violet-500 animate-pulse" />
            <h3 className={`text-sm font-display font-bold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Refer & Earn $75</h3>
          </div>

          <p className="text-[11px] text-zinc-400 leading-normal font-normal">
            Invite your network and secure commissions of **$75.00** instantly per verified invite + a lifetime **25% fee** discount rebate.
          </p>

          <div className="space-y-1.5">
            <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono">Share Referral Link</span>
            <div className="flex items-center bg-zinc-950 border border-zinc-850 rounded-xl p-2 justify-between">
              <span className="text-[10px] font-mono text-zinc-400 truncate max-w-[130px] select-text">
                https://konnectly.com/signup?ref={user.referralCode}
              </span>
              <button onClick={copyReferralLink} className="hover:text-violet-500 text-zinc-400 p-1 rounded">
                {copyStatus ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex justify-between items-center text-[10px] text-zinc-500 mb-1 font-semibold uppercase">
              <span>Earnings progress</span>
              <span className="font-mono text-zinc-300">${user.referralsEarnings} earned</span>
            </div>
            <div className="h-1.5 bg-zinc-850 rounded-full w-full overflow-hidden">
              <div className="h-full bg-violet-600 rounded-full transition-all" style={{ width: `${Math.min(100, (user.referralsCount / 10) * 100)}%` }}></div>
            </div>
            <span className="text-[9px] text-zinc-500 block text-right mt-1 font-mono">
              Invited: {user.referralsCount} users
            </span>
          </div>
        </div>

        {/* Top Elite Referrers Leaderboard */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="flex items-center gap-3 border-b dark:border-zinc-855 border-zinc-150 pb-2 mb-3">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className={`text-xs font-display font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Elite Referrers</h3>
          </div>

          <div className="space-y-2 text-xs">
            {referralLeaderboard.map(leader => (
              <div key={leader.rank} className="flex items-center justify-between p-2 rounded-xl dark:bg-zinc-950 bg-zinc-50 border dark:border-zinc-855 border-zinc-150">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-zinc-500 text-[10px]">#{leader.rank}</span>
                  <span className={`font-semibold ${isDarkMode ? 'text-zinc-350' : 'text-zinc-800'}`}>{leader.name}</span>
                </div>
                <div className="text-right font-mono text-[11px]">
                  <span className="block font-bold text-violet-500">+${leader.earned.toLocaleString()}</span>
                  <span className="text-[9px] text-zinc-500 block">{leader.count} signups</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
