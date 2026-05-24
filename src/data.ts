import { CopyTrader, VideoAd, Candle } from './types';

export const videoAdsList: VideoAd[] = [
  {
    id: 'ad-1',
    title: 'Solv Protocol: Unlocking Decentralized Yield vaults',
    duration: 30,
    rewardAmount: 1.80,
    advertiser: 'Solv Web3 Labs',
    category: 'DeFi Ecosystem',
    bannerColor: 'from-fuchsia-600 to-indigo-600'
  },
  {
    id: 'ad-2',
    title: 'Ledger Flex: Next-Gen Secure Hardware wallets with E-Ink Display',
    duration: 45,
    rewardAmount: 2.25,
    advertiser: 'Ledger SAS',
    category: 'Web3 Security',
    bannerColor: 'from-amber-600 to-red-600'
  },
  {
    id: 'ad-3',
    title: 'Nexus Prime: Instant Multi-Chain Aggregator & Bridge',
    duration: 15,
    rewardAmount: 0.85,
    advertiser: 'Nexus Aggregator',
    category: 'Layer-2 Solutions',
    bannerColor: 'from-cyan-600 to-emerald-600'
  },
  {
    id: 'ad-4',
    title: 'Vantage Trading Bot: AI-Driven Quant Strategy Execution',
    duration: 60,
    rewardAmount: 3.50,
    advertiser: 'Vantage Algos Ltd',
    category: 'Algorithmic Trading',
    bannerColor: 'from-purple-600 to-pink-600'
  },
  {
    id: 'ad-5',
    title: 'Konnectly VIP Core: Leverage Pinning to Win Exclusive Prizes',
    duration: 20,
    rewardAmount: 1.20,
    advertiser: 'Konnectly Ventures',
    category: 'Native Promotions',
    bannerColor: 'from-blue-600 to-indigo-600'
  }
];

export const copyTradersList: CopyTrader[] = [
  {
    id: 'trader-1',
    username: 'AlphaScalper_XP',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    rank: 1,
    roi30d: 184.2,
    winRate: 96.8,
    aum: 2450000,
    copiersCount: 4210,
    riskScore: 7,
    usesPinnedTargets: true,
    sharedPins: [
      { price: 92450, type: 'buy', label: 'Support Re-test', notes: 'Strong institutional accumulation zone', probabilityPercent: 88, isAlertEnabled: true, createdAt: '' },
      { price: 94800, type: 'sell', label: 'Local Resistance', notes: 'Take profit level for momentum long position', probabilityPercent: 75, isAlertEnabled: false, createdAt: '' }
    ]
  },
  {
    id: 'trader-2',
    username: 'PinPilot_Max',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    rank: 2,
    roi30d: 119.5,
    winRate: 91.2,
    aum: 890000,
    copiersCount: 1890,
    riskScore: 4,
    usesPinnedTargets: true,
    sharedPins: [
      { price: 91200, type: 'buy', label: 'Golden Pocket Fib', notes: 'Extremely high success probability re-entry', probabilityPercent: 92, isAlertEnabled: true, createdAt: '' },
      { price: 96000, type: 'sell', label: 'Macro Resistance', notes: 'Heavy order book sell wall situated here', probabilityPercent: 85, isAlertEnabled: true, createdAt: '' }
    ]
  },
  {
    id: 'trader-3',
    username: 'LadyCrypto_PinTarget',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    rank: 3,
    roi30d: 94.7,
    winRate: 88.5,
    aum: 620000,
    copiersCount: 1540,
    riskScore: 3,
    usesPinnedTargets: true,
    sharedPins: [
      { price: 93100, type: 'buy', label: 'Trendline Touch', notes: 'Rising trend active support level', probabilityPercent: 82, isAlertEnabled: false, createdAt: '' },
      { price: 95400, type: 'sell', label: 'Range High TP', notes: 'Securing profits at psychological trigger', probabilityPercent: 80, isAlertEnabled: true, createdAt: '' }
    ]
  },
  {
    id: 'trader-4',
    username: 'Vantage_Capital',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    rank: 4,
    roi30d: 82.1,
    winRate: 85.0,
    aum: 4800000,
    copiersCount: 6500,
    riskScore: 5,
    usesPinnedTargets: false,
    sharedPins: []
  },
  {
    id: 'trader-5',
    username: 'SwingWhale_BTC',
    avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=150',
    rank: 5,
    roi30d: 65.4,
    winRate: 81.3,
    aum: 1120000,
    copiersCount: 920,
    riskScore: 2,
    usesPinnedTargets: true,
    sharedPins: [
      { price: 89500, type: 'buy', label: 'Bull Flag Base', notes: 'Daily SMA retest looking incredibly clean', probabilityPercent: 90, isAlertEnabled: true, createdAt: '' }
    ]
  }
];

export const academyArticles = [
  {
    id: 'art-1',
    title: 'Visual Pinning: Elevating Execution Accuracy',
    duration: '4 min read',
    category: 'Platform Guide',
    points: 15,
    rewardAmount: 0.50,
    summary: 'Price Pinning lets traders bookmark high-conviction zones directly on our interactive HTML5 canvas. Connect pins straight to orders to prevent slippage and trade emotionless.',
    quiz: {
      question: 'What is the primary benefit of the price pinning system inside Konnectly?',
      options: [
        'It increases leverage to 1000x automatically',
        'It lets you map out high-conviction zones and execute them directly with 1 click',
        'It generates premium indicators on the TradingView chart'
      ],
      correctAnswerIndex: 1
    }
  },
  {
    id: 'art-2',
    title: 'Understanding Multi-Bracket Profit Limits',
    duration: '5 min read',
    category: 'Risk Management',
    points: 20,
    rewardAmount: 0.75,
    summary: 'A multi-bracket TP/SL allows you to carve out up to 8 take-profit and stop-loss steps. This ensures structured scaling and locked-in gains during volatile, fast price action.',
    quiz: {
      question: 'How many separate bracket levels (TP/SL) can you set on a Konnectly order?',
      options: [
        'Only 1 level',
        'Up to 8 custom execution brackets',
        'Unlimited'
      ],
      correctAnswerIndex: 1
    }
  },
  {
    id: 'art-3',
    title: 'Safe Leverage & Position Sizing Framework',
    duration: '6 min read',
    category: 'Leverage Mechanics',
    points: 25,
    rewardAmount: 1.00,
    summary: 'High leverage (like 50x or 125x) should be used strictly with isolated margin and accurate stop losses. Never risk more than 1-2% of total capital on any single contract trade.',
    quiz: {
      question: 'With isolated margin and 50x leverage, what percentage price move against you triggers liquidation?',
      options: [
        'Roughly 2%',
        'Roughly 10%',
        'Roughly 50%'
      ],
      correctAnswerIndex: 0
    }
  }
];

// Helper to generate full realistic historical candlestick dataset (OHLCV)
export function generateHistoricCandles(symbol: string, length = 120, basePrice = 93500): Candle[] {
  const data: Candle[] = [];
  let currentPrice = basePrice;
  let currentTime = Math.floor(Date.now() / 1000) - length * 60; // 1-minute intervals

  for (let i = 0; i < length; i++) {
    const change = (Math.random() - 0.495) * (currentPrice * 0.002); // slight bullish trend
    const open = currentPrice;
    const close = currentPrice + change;
    
    const volatility = currentPrice * 0.003 * Math.random();
    const high = Math.max(open, close) + volatility;
    const low = Math.min(open, close) - volatility;
    const volume = Math.floor(10 + Math.random() * 90);

    data.push({
      time: currentTime,
      open,
      high,
      low,
      close,
      volume
    });

    currentPrice = close;
    currentTime += 60; // +1 minute
  }

  return data;
}

// Generate starting balances for popular ticker coins
export const initialAssets = [
  { name: 'Bitcoin', symbol: 'BTC', price: 93450, change24h: 3.42, balance: 0.0, balanceValue: 0, image: 'https://cdn-icons-png.flaticon.com/128/14155/14155138.png' },
  { name: 'Ethereum', symbol: 'ETH', price: 3450, change24h: 1.85, balance: 0.0, balanceValue: 0, image: 'https://cdn-icons-png.flaticon.com/128/14155/14155146.png' },
  { name: 'Solana', symbol: 'SOL', price: 168.40, change24h: 5.12, balance: 0.0, balanceValue: 0, image: 'https://cryptologos.cc/logos/solana-sol-logo.png' },
  { name: 'Tether', symbol: 'USDT', price: 1.00, change24h: 0.02, balance: 0.0, balanceValue: 0, image: 'https://cdn-icons-png.flaticon.com/128/14155/14155160.png' }
];
