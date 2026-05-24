export interface UserAccount {
  username: string;
  email: string;
  isVerified: boolean;
  hasWelcomeBonus: boolean;
  spotBalance: number;       // Starts with $200 bonus once verified
  futuresBalance: number;
  referralsCount: number;
  referralsEarnings: number;
  totalAdsWatchedToday: number;
  todaysAdEarnings: number;
  antiPhishingCode: string;
  is2FAEnabled: boolean;
  vipTier: number;            // 1-10
  referralCode: string;
}

export interface PricePin {
  id: string;
  price: number;
  type: 'buy' | 'sell';       // buy = green, sell = red
  label: string;
  notes: string;
  probabilityPercent: number; // e.g. 75
  isAlertEnabled: boolean;
  createdAt: string;
}

export interface Position {
  id: string;
  symbol: string;            // e.g. "BTC/USDT"
  side: 'LONG' | 'SHORT';
  entryPrice: number;
  leverage: number;
  quantity: number;
  marginMode: 'isolated' | 'cross';
  tpPrice?: number;
  slPrice?: number;
  pnl: number;
  pnlPercentage: number;
  isOpen: boolean;
}

export interface ActiveOrder {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'LIMIT' | 'MARKET' | 'STOP_LIMIT';
  price: number;
  quantity: number;
  leverage: number;
  createdAt: string;
}

export interface VideoAd {
  id: string;
  title: string;
  duration: number;          // in seconds (15-60)
  rewardAmount: number;      // $0.50 to $3.50
  advertiser: string;
  category: string;
  bannerColor: string;
}

export interface CopyTrader {
  id: string;
  username: string;
  avatar: string;
  rank: number;
  roi30d: number;            // e.g. 142.5
  winRate: number;           // e.g. 94.2
  aum: number;               // Assets under management ($)
  copiersCount: number;
  riskScore: number;         // 1-10
  usesPinnedTargets: boolean;
  sharedPins: Omit<PricePin, 'id'>[];
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'AD_REWARD' | 'WELCOME_BONUS' | 'TRADE_PROFIT' | 'TRADE_LOSS';
  amount: number;
  asset: string;             // e.g. "USDT", "BTC"
  timestamp: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  txHash?: string;
}

export interface Candle {
  time: number;              // unix timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
