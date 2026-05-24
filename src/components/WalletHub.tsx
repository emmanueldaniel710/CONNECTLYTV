import React, { useState } from 'react';
import { 
  PlusCircle, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Copy, Check,
  ShieldCheck, AlertTriangle, Coins, RefreshCw, Smartphone, Key, CircleDollarSign
} from 'lucide-react';
import { UserAccount, Transaction } from '../types';

interface WalletHubProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  isDarkMode: boolean;
}

export default function WalletHub({
  user,
  setUser,
  transactions,
  setTransactions,
  isDarkMode
}: WalletHubProps) {
  const [activeTab, setActiveTab] = useState<'DEPOSIT' | 'WITHDRAW' | 'TRANSFER'>('DEPOSIT');
  const [depositCoin, setDepositCoin] = useState<'USDT' | 'BTC' | 'ETH' | 'SOL'>('USDT');
  const [withdrawCoin, setWithdrawCoin] = useState<'USDT' | 'BTC' | 'ETH' | 'SOL'>('USDT');
  const [network, setNetwork] = useState<string>('TRC-20');
  
  // Deposit simulation fields
  const [simulateAmount, setSimulateAmount] = useState<number>(1000);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  // Withdrawal fields
  const [withdrawAddress, setWithdrawAddress] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<number>(100);
  const [twoFactorCode, setTwoFactorCode] = useState<string>('');
  const [withdrawSuccessMsg, setWithdrawSuccessMsg] = useState<string | null>(null);

  // Transfer fields
  const [transferAmount, setTransferAmount] = useState<number>(100);
  const [transferSide, setTransferSide] = useState<'SPOT_TO_FUTURES' | 'FUTURES_TO_SPOT'>('SPOT_TO_FUTURES');
  const [transferSuccessMsg, setTransferSuccessMsg] = useState<string | null>(null);

  // QR deposit address dictionary
  const coinAddresses = {
    USDT: 'TYoK92KkYp7pMxsWh7gC7As8HksPrJnKSA',
    BTC: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    ETH: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    SOL: 'Ggbe7Z6Ue5Hks8UvS6K98KxUnPskJ92Kn6sY'
  };

  const copyAddressToClipboard = () => {
    navigator.clipboard.writeText(coinAddresses[depositCoin]);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const executeSimulatedDeposit = () => {
    if (simulateAmount <= 0) return;

    setUser(prev => ({
      ...prev,
      spotBalance: prev.spotBalance + simulateAmount
    }));

    const tx: Transaction = {
      id: `dep-${Date.now()}`,
      type: 'DEPOSIT',
      amount: simulateAmount,
      asset: depositCoin,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: `TX_DEPOSIT_${depositCoin}_${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    };

    setTransactions(prev => [tx, ...prev]);
    alert(`Successfully deposited $${simulateAmount.toLocaleString()} worth of ${depositCoin} into your Spot balance (Sandbox Simulation).`);
  };

  const executeWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();

    if (!withdrawAddress.trim()) {
      alert("Please enter a valid destination hash address.");
      return;
    }

    if (withdrawAmount <= 0) {
      alert("Amount must be greater than zero.");
      return;
    }

    if (withdrawAmount > user.spotBalance) {
      alert(`Insufficient funds. Your spot wallet only holds $${user.spotBalance.toFixed(2)} USDT.`);
      return;
    }

    // Checking if 2FA is expected
    if (user.is2FAEnabled && !twoFactorCode.trim()) {
      alert("Please provide the 6-digit authenticator code (Anti-Phishing and Security policy).");
      return;
    }

    // Tiered limit check
    const maxWithdraw = user.isVerified ? 100000 : 5000;
    if (withdrawAmount > maxWithdraw) {
      alert(`Withdrawal limit exceeded. New unverified accounts can withdraw up to $5,000 daily. Complete email verification to withdraw up to $100,000/day.`);
      return;
    }

    // Subtract and record
    const withdrawalFee = withdrawCoin === 'USDT' ? 1.0 : withdrawCoin === 'SOL' ? 0.01 : 15.0;
    setUser(prev => ({
      ...prev,
      spotBalance: prev.spotBalance - withdrawAmount
    }));

    const tx: Transaction = {
      id: `wdr-${Date.now()}`,
      type: 'WITHDRAWAL',
      amount: withdrawAmount,
      asset: withdrawCoin,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: `TX_WITHDRAW_${withdrawCoin}_${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    };

    setTransactions(prev => [tx, ...prev]);
    setWithdrawSuccessMsg(`Withdrawal of $${withdrawAmount} ${withdrawCoin} successfully recorded on blockchain! Net settlement minus $${withdrawalFee} fees is processing.`);

    // Reset fields
    setWithdrawAmount(100);
    setWithdrawAddress('');
    setTwoFactorCode('');

    setTimeout(() => {
      setWithdrawSuccessMsg(null);
    }, 6000);
  };

  const executeInternalTransfer = (e: React.FormEvent) => {
    e.preventDefault();

    if (transferAmount <= 0) {
      alert("Please enter a valid transfer value.");
      return;
    }

    if (transferSide === 'SPOT_TO_FUTURES') {
      if (transferAmount > user.spotBalance) {
        alert("Insufficient Spot balance to transfer.");
        return;
      }
      setUser(prev => ({
        ...prev,
        spotBalance: prev.spotBalance - transferAmount,
        futuresBalance: prev.futuresBalance + transferAmount
      }));
    } else {
      if (transferAmount > user.futuresBalance) {
        alert("Insufficient Futures collateral to transfer.");
        return;
      }
      setUser(prev => ({
        ...prev,
        spotBalance: prev.spotBalance + transferAmount,
        futuresBalance: prev.futuresBalance - transferAmount
      }));
    }

    setTransferSuccessMsg(`Transferred $${transferAmount.toFixed(2)} internally successfully.`);
    setTimeout(() => setTransferSuccessMsg(null), 4000);
  };

  return (
    <div id="wallet-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      
      {/* Upper Navigation Tabs (4 cols) */}
      <div id="wallet-side-tabs" className="lg:col-span-4 space-y-4">
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm`}>
          <div className="space-y-4">
            <span className={`text-[10px] uppercase font-bold tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>CURRENCY SHELF</span>
            <div className="flex flex-col gap-2">
              <button
                id="btn-tab-dep"
                onClick={() => setActiveTab('DEPOSIT')}
                className={`w-full p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                  activeTab === 'DEPOSIT' 
                    ? 'bg-emerald-500 text-white shadow-md' 
                    : (isDarkMode ? 'bg-zinc-950 hover:bg-zinc-850 text-zinc-300' : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-850')
                }`}
              >
                <span className="flex items-center gap-2">
                  <ArrowDownLeft className="w-4 h-4" /> Deposit Funds
                </span>
                <span className="text-[10px] opacity-80">(No KYC Needed)</span>
              </button>
              
              <button
                id="btn-tab-wdr"
                onClick={() => setActiveTab('WITHDRAW')}
                className={`w-full p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                  activeTab === 'WITHDRAW' 
                    ? 'bg-rose-500 text-white shadow-md' 
                    : (isDarkMode ? 'bg-zinc-950 hover:bg-zinc-850 text-zinc-300' : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-850')
                }`}
              >
                <span className="flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4" /> Withdraw Earnings
                </span>
                <span className="text-[10px] opacity-80">Tier Limits</span>
              </button>
              
              <button
                id="btn-tab-trf"
                onClick={() => setActiveTab('TRANSFER')}
                className={`w-full p-3 rounded-xl flex items-center justify-between text-xs font-bold transition-all ${
                  activeTab === 'TRANSFER' 
                    ? 'bg-violet-600 text-white shadow-md' 
                    : (isDarkMode ? 'bg-zinc-950 hover:bg-zinc-850 text-zinc-300' : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-850')
                }`}
              >
                <span className="flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4" /> Internal Transfer
                </span>
                <span className="text-[10px] opacity-80">Spot ⇄ Futures</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic balances summary */}
        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-805' : 'bg-white border-zinc-200'}`}>
          <h3 className="text-xs uppercase font-bold tracking-widest text-zinc-400 mb-3 flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-emerald-500" /> Wallet Balances
          </h3>
          <div className="space-y-4">
            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-850">
              <span className="text-[9px] text-zinc-500 block">AVAILABLE SPOT (USDT)</span>
              <span className="text-xl font-mono font-bold text-white">${user.spotBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-850">
              <span className="text-[9px] text-zinc-500 block">FUTURES COLLATERAL (USDT)</span>
              <span className="text-xl font-mono font-bold text-violet-400">${user.futuresBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main interactive window (8 cols) */}
      <div id="wallet-main" className="lg:col-span-8">
        
        {/* TAB 1: Deposit */}
        {activeTab === 'DEPOSIT' && (
          <div id="wallet-deposit-view" className={`p-6 rounded-2xl border h-full space-y-6 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="border-b dark:border-zinc-855 border-zinc-150 pb-3">
              <h3 className={`text-lg font-display font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Cryptocurrency Deposits</h3>
              <p className="text-xs text-zinc-400">Add capital safely via secure blockchain channels. Spot funds settle in 1 block.</p>
            </div>

            {/* Select crypto to deposit */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">1. Select Asset</label>
              <div className="grid grid-cols-4 gap-2">
                {(['USDT', 'BTC', 'ETH', 'SOL'] as const).map(coin => (
                  <button
                    key={coin}
                    id={`dep-coin-${coin}`}
                    onClick={() => setDepositCoin(coin)}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                      depositCoin === coin 
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500 font-extrabold' 
                        : (isDarkMode ? 'border-zinc-800 text-zinc-400 hover:border-zinc-600 bg-zinc-950' : 'border-zinc-200 text-zinc-650 hover:bg-zinc-50')
                    }`}
                  >
                    {coin}
                  </button>
                ))}
              </div>
            </div>

            {/* Network layout selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">2. Transfer Network</label>
              <select
                id="deposit-network"
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className={`w-full p-2.5 outline-none rounded-xl text-xs font-mono font-bold border ${
                  isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                }`}
              >
                <option value="TRC-20">Tron TRC-20 (Lowest standard fees, fast)</option>
                <option value="ERC-20">Ethereum ERC-20 (High priority, secure)</option>
                <option value="SOL">Solana Native Contract Network</option>
              </select>
            </div>

            {/* Address Box with Copy Target */}
            <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-2xl flex flex-col md:flex-row items-center gap-4 justify-between">
              
              {/* Box visual QR Simulator */}
              <div className="w-20 h-20 bg-white p-1 rounded-xl shrink-0 flex items-center justify-center">
                <div className="w-18 h-18 border-4 border-emerald-950 flex flex-wrap items-center justify-center text-[8px] font-mono select-none overflow-hidden text-emerald-950 bg-white leading-tight">
                  <div className="w-6 h-6 border-4 border-emerald-950 bg-emerald-950"></div>
                  <div className="w-6 h-6"></div>
                  <div className="w-6 h-6 border-4 border-emerald-950 select-none"></div>
                  <span>LINK {depositCoin}</span>
                </div>
              </div>

              <div className="space-y-2 w-full text-center md:text-left">
                <span className="text-[9px] font-bold text-zinc-500 block uppercase tracking-wider">Your Unique Escrow Address</span>
                <span id="deposit-address-copy" className="font-mono text-xs text-white break-all bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg block">
                  {coinAddresses[depositCoin]}
                </span>
                <div className="flex justify-center md:justify-start gap-3 text-[10px] text-zinc-400">
                  <button onClick={copyAddressToClipboard} className="hover:text-emerald-500 flex items-center gap-1">
                    {copySuccess ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copySuccess ? 'Copied' : 'Copy address to clipboard'}
                  </button>
                  <span>• Settle time: ~1 min (1 confirmations)</span>
                </div>
              </div>
            </div>

            {/* Sandboxed instant simulator deposit button */}
            <div className="pt-4 border-t dark:border-zinc-855 border-zinc-150 space-y-3">
              <div className="flex items-center gap-2 p-3 rounded-xl border border-dashed border-amber-500/20 bg-amber-500/5 text-xs text-amber-500 leading-normal">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Sandbox Mode is Active. Need testing coins? Use the emulator button below to credit up to $10,000 spot capital instantly.</span>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className={`flex items-center border rounded-xl px-3 py-2 w-full md:w-48 ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`}>
                  <CircleDollarSign className="w-4 h-4 text-zinc-500 shrink-0 mr-1.5" />
                  <input
                    type="number"
                    id="input-sim-dep"
                    className="bg-transparent text-xs text-white outline-none w-full font-mono font-semibold"
                    value={simulateAmount}
                    onChange={(e) => setSimulateAmount(Number(e.target.value))}
                  />
                  <span className="text-[10px] text-zinc-500">USDT</span>
                </div>

                <button
                  id="simulate-deposit-action"
                  onClick={executeSimulatedDeposit}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl active:scale-95 transition-all w-full md:w-auto"
                >
                  Simulate Deposit Settle
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Withdraw */}
        {activeTab === 'WITHDRAW' && (
          <form onSubmit={executeWithdrawal} id="wallet-withdraw-view" className={`p-6 rounded-2xl border h-full space-y-5 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="border-b dark:border-zinc-855 border-zinc-150 pb-3">
              <h3 className={`text-lg font-display font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Withdraw Earnings</h3>
              <p className="text-xs text-zinc-400">Withdraw profits or rewards straight to your private external wallet securely.</p>
            </div>

            {withdrawSuccessMsg && (
              <div id="withdraw-success-alert" className="p-4 bg-emerald-500/10 text-emerald-500 text-xs rounded-xl flex items-start gap-2 border border-emerald-500/25">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{withdrawSuccessMsg}</span>
              </div>
            )}

            {/* Select coin */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">1. Coin Asset to Withdraw</label>
              <div className="grid grid-cols-4 gap-2">
                {(['USDT', 'BTC', 'ETH', 'SOL'] as const).map(coin => (
                  <button
                    key={coin}
                    type="button"
                    onClick={() => setWithdrawCoin(coin)}
                    className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                      withdrawCoin === coin 
                        ? 'bg-rose-500/10 border-rose-500 text-rose-500 font-extrabold' 
                        : (isDarkMode ? 'border-zinc-800 text-zinc-400 hover:border-zinc-650 bg-zinc-950' : 'border-zinc-200 text-zinc-650 hover:bg-zinc-50')
                    }`}
                  >
                    {coin}
                  </button>
                ))}
              </div>
            </div>

            {/* Destination Address */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">2. External Destination Address</label>
              <input
                type="text"
                id="withdraw-wallet-addr"
                required
                placeholder="e.g. TYoK92KkYp7pMxsWh7gC7As8HksPrJnKSA"
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
                className={`w-full p-2.5 outline-none rounded-xl text-xs font-mono border ${
                  isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'
                }`}
              />
            </div>

            {/* Amount */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">3. Quantity To Withdraw</label>
                  <button 
                    type="button" 
                    onClick={() => setWithdrawAmount(user.spotBalance)} 
                    className="text-[9px] hover:underline text-emerald-500 font-semibold"
                  >
                    Full Balance
                  </button>
                </div>
                <input
                  type="number"
                  id="withdraw-quantum"
                  required
                  min="5"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  className={`w-full p-2.5 outline-none rounded-xl text-xs font-mono font-semibold border ${
                    isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'
                  }`}
                />
              </div>

              {/* 2FA Authenticator Code */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                  4. Security 2FA Google Pin {user.is2FAEnabled && <span className="text-emerald-500">*Required</span>}
                </label>
                <input
                  type="password"
                  id="withdraw-2fa-input"
                  required={user.is2FAEnabled}
                  placeholder={user.is2FAEnabled ? "Enter 6-digit authenticator code" : "2FA is optional (Configure in Security)"}
                  disabled={!user.is2FAEnabled}
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className={`w-full p-2.5 outline-none rounded-xl text-xs font-mono border ${
                    isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'
                  } ${!user.is2FAEnabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>

            <div className="pt-2 pl-2 border-l-2 border-emerald-500 text-[11px] text-zinc-400 space-y-1 leading-normal font-mono">
              <div className="flex justify-between">
                <span>Withdrawal Channel:</span>
                <span>ESCROW GATEWAY v4</span>
              </div>
              <div className="flex justify-between">
                <span>Tier Limitation Daily Max:</span>
                <span className="font-semibold text-rose-500">{user.isVerified ? '$100,000 USDT' : '$5,000 USDT (Verify now to lift)'}</span>
              </div>
            </div>

            <button
              type="submit"
              id="wallet-withdrawal-submit"
              className="w-full py-3 text-xs uppercase tracking-wider bg-rose-500 hover:bg-rose-600 text-white font-extrabold rounded-xl active:scale-95 transition-all flex items-center justify-center gap-1"
            >
              <ArrowUpRight className="w-4 h-4" /> Finalize Crypto Settle Out
            </button>
          </form>
        )}

        {/* TAB 3: Futures Transfer */}
        {activeTab === 'TRANSFER' && (
          <form onSubmit={executeInternalTransfer} id="wallet-transfer-view" className={`p-6 rounded-2xl border h-full space-y-6 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="border-b dark:border-zinc-855 border-zinc-150 pb-3">
              <h3 className={`text-lg font-display font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>Internal Margin Allocation</h3>
              <p className="text-xs text-zinc-400">Shift collateral instantly between spot wallets and leverage futures panels.</p>
            </div>

            {transferSuccessMsg && (
              <div id="transfer-success-alert" className="p-3 bg-emerald-500/10 text-emerald-500 text-xs rounded-xl flex items-center gap-2 border border-emerald-500/15">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{transferSuccessMsg}</span>
              </div>
            )}

            {/* Side logic toggler */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Transfer Direction</label>
              <div className="grid grid-cols-2 p-1.5 bg-zinc-950 rounded-xl border border-zinc-850">
                <button
                  type="button"
                  id="side-spot-fut"
                  onClick={() => setTransferSide('SPOT_TO_FUTURES')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    transferSide === 'SPOT_TO_FUTURES' ? 'bg-violet-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Spot Wallet ➔ Futures Collateral
                </button>
                <button
                  type="button"
                  id="side-fut-spot"
                  onClick={() => setTransferSide('FUTURES_TO_SPOT')}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    transferSide === 'FUTURES_TO_SPOT' ? 'bg-violet-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Futures Collateral ➔ Spot Wallet
                </button>
              </div>
            </div>

            {/* Amount input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-bold text-zinc-400">
                <span>Value to Transfer</span>
                <span className="font-mono">
                  Available: {transferSide === 'SPOT_TO_FUTURES' ? `$${user.spotBalance.toFixed(2)} USDT` : `$${user.futuresBalance.toFixed(2)} USDT`}
                </span>
              </div>
              <div className={`flex items-center border rounded-xl p-2.5 ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <input
                  type="number"
                  id="transfer-amount-input"
                  required
                  min="1"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(Number(e.target.value))}
                  className="bg-transparent text-sm w-full outline-none font-mono text-white font-semibold"
                />
                <span className="text-xs text-zinc-500 font-mono">USDT</span>
              </div>
            </div>

            <button
              type="submit"
              id="wallet-transfer-submit"
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl active:scale-95 transition-all"
            >
              Confirm Collateral Transfer
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
