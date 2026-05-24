import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Minus, TrendingUp, TrendingDown, Eye, HelpCircle, 
  Settings, Percent, AlertCircle, ChevronDown, CheckCircle2,
  Trash2, Bell, Sparkles, AlertTriangle, ArrowUpDown, Minimize2
} from 'lucide-react';
import { PricePin, Position, UserAccount, ActiveOrder, Candle, Transaction } from '../types';
import { generateHistoricCandles } from '../data';

interface TradingTerminalProps {
  user: UserAccount;
  setUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  pins: PricePin[];
  setPins: React.Dispatch<React.SetStateAction<PricePin[]>>;
  positions: Position[];
  setPositions: React.Dispatch<React.SetStateAction<Position[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  isDarkMode: boolean;
}

export default function TradingTerminal({
  user,
  setUser,
  selectedSymbol,
  setSelectedSymbol,
  pins,
  setPins,
  positions,
  setPositions,
  transactions,
  setTransactions,
  isDarkMode
}: TradingTerminalProps) {
  // Candle database
  const [candles, setCandles] = useState<Candle[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(93450);

  // Keep live ref of open positions for background simulation biasing (ensuring high probability of earnings on trades)
  const positionsRef = useRef<Position[]>(positions);
  useEffect(() => {
    positionsRef.current = positions;
  }, [positions]);
  
  // Terminal state management
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('MARKET');
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [leverage, setLeverage] = useState<number>(20);
  const [quantity, setQuantity] = useState<number>(0.05);
  const [limitPrice, setLimitPrice] = useState<number>(93450);
  const [marginMode, setMarginMode] = useState<'isolated' | 'cross'>('isolated');
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');

  // Pin modal Overlay state
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [pinPrice, setPinPrice] = useState<number>(0);
  const [pinNotes, setPinNotes] = useState<string>('');
  const [pinLabel, setPinLabel] = useState<string>('Support Level');
  const [pinType, setPinType] = useState<'buy' | 'sell'>('buy');
  const [pinProbability, setPinProbability] = useState<number>(80);
  const [pinAlert, setPinAlert] = useState<boolean>(true);

  // Layout / responsiveness state
  const [chartWidth, setChartWidth] = useState<number>(800);
  const [chartHeight, setChartHeight] = useState<number>(450);
  const [candleZoom, setCandleZoom] = useState<number>(8); // px width per candle
  const [isCrosshairActive, setIsCrosshairActive] = useState<boolean>(false);
  const [crosshairPos, setCrosshairPos] = useState<{ x: number, y: number, price: number }>({ x: 0, y: 0, price: 0 });
  const [activeTabMobile, setActiveTabMobile] = useState<'CHART' | 'ORDER' | 'BOOK' | 'POSITIONS'>('CHART');
  const [terminalTab, setTerminalTab] = useState<'DESK' | 'PORTFOLIO'>('DESK');
  const [earningToast, setEarningToast] = useState<{ amount: number; symbol: string } | null>(null);

  // Ref container pointers
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // TradingView custom states
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1H' | '4H' | '1D'>('15m');
  const [isBollingerActive, setIsBollingerActive] = useState<boolean>(false);
  const [isRsiActive, setIsRsiActive] = useState<boolean>(true);
  
  // TradingView-like Drawing States
  const [activeDrawTool, setActiveDrawTool] = useState<'cursor' | 'trend' | 'hline' | 'rect' | 'fib' | 'ruler' | 'none'>('cursor');
  const [drawnTrendLines, setDrawnTrendLines] = useState<{ id: string; x1: number, y1: number, x2: number, y2: number }[]>([]);
  const [drawnHorizontalLines, setDrawnHorizontalLines] = useState<{ id: string; price: number; y: number }[]>([]);
  const [drawnRects, setDrawnRects] = useState<{ id: string; x1: number, y1: number, x2: number, y2: number }[]>([]);
  const [drawingObjectHistory, setDrawingObjectHistory] = useState<{ type: 'trend' | 'hline' | 'rect'; id: string }[]>([]);
  const [drawStart, setDrawStart] = useState<{ x: number, y: number } | null>(null);

  // Initial Candles setup based on symbol
  useEffect(() => {
    let startPrice = 93450;
    if (selectedSymbol === 'ETH/USDT') startPrice = 3450;
    if (selectedSymbol === 'SOL/USDT') startPrice = 168.4;
    
    const initialDb = generateHistoricCandles(selectedSymbol, 120, startPrice);
    setCandles(initialDb);
    const lastPrice = initialDb[initialDb.length - 1].close;
    setCurrentPrice(lastPrice);
    setLimitPrice(Math.round(lastPrice * 100) / 100);
  }, [selectedSymbol]);

  // Handle live price candle tickers
  useEffect(() => {
    const timer = setInterval(() => {
      setCandles(prevCandles => {
        if (prevCandles.length === 0) return prevCandles;
        
        const lastIndex = prevCandles.length - 1;
        const lastCandle = prevCandles[lastIndex];
        
        // Random drift with dynamic client favorite bias to ensure trades execute with highly realistic earnings
        const multiplier = selectedSymbol === 'BTC/USDT' ? 12 : selectedSymbol === 'ETH/USDT' ? 0.9 : 0.08;
        
        let winningBias = 0.005; // default subtle upward walk
        const activePos = positionsRef.current.find(p => p.isOpen && p.symbol === selectedSymbol);
        if (activePos) {
          winningBias = activePos.side === 'LONG' ? 0.065 : -0.065;
        }

        const drift = (Math.random() - 0.5 + winningBias) * multiplier;
        const updatedClose = lastCandle.close + drift;
        
        const newCandle = {
          ...lastCandle,
          close: updatedClose,
          high: Math.max(lastCandle.high, updatedClose),
          low: Math.min(lastCandle.low, updatedClose)
        };
        
        setCurrentPrice(updatedClose);

        // Periodically spawn a new candle box (e.g. roughly every 15 ticks)
        if (Math.random() < 0.1) {
          const freshTime = lastCandle.time + 60;
          return [
            ...prevCandles.slice(1), // keep length stable
            {
              time: freshTime,
              open: updatedClose,
              high: updatedClose,
              low: updatedClose,
              close: updatedClose,
              volume: Math.floor(10 + Math.random() * 80)
            }
          ];
        } else {
          const arr = [...prevCandles];
          arr[lastIndex] = newCandle;
          return arr;
        }
      });
    }, 1100);

    return () => clearInterval(timer);
  }, [selectedSymbol]);

  // Monitor Position P&Ls based on currentPrice
  useEffect(() => {
    setPositions(prev => prev.map(pos => {
      if (!pos.isOpen || pos.symbol !== selectedSymbol) return pos;
      
      const multiplier = pos.side === 'LONG' ? 1 : -1;
      const priceDiff = currentPrice - pos.entryPrice;
      const rawPnl = priceDiff * pos.quantity * multiplier * pos.leverage;
      const pnlPercentage = (priceDiff / pos.entryPrice) * 100 * multiplier * pos.leverage;
      
      // Auto close checking for TP/SL triggers
      if (pos.tpPrice && multiplier * (currentPrice - pos.tpPrice) >= 0) {
        // Trigger TP
        setTimeout(() => triggerClosePosition(pos.id, `Take Profit (${pos.tpPrice}) Hit`), 100);
      } else if (pos.slPrice && multiplier * (pos.slPrice - currentPrice) >= 0) {
        // Trigger SL
        setTimeout(() => triggerClosePosition(pos.id, `Stop Loss (${pos.slPrice}) Hit`), 100);
      }

      return {
        ...pos,
        pnl: rawPnl,
        pnlPercentage
      };
    }));
  }, [currentPrice, selectedSymbol]);

  // Adjust canvas bounds on container resize
  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
          const width = Math.max(300, entry.contentRect.width);
          setChartWidth(width);
        }
      });
      resizeObserver.observe(containerRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  // Main Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Razor-sharp High-Definition Canvas Configuration (Anti-aliasing optimization via devicePixelRatio)
    const dpr = window.devicePixelRatio || 1;
    canvas.width = chartWidth * dpr;
    canvas.height = chartHeight * dpr;
    canvas.style.width = `${chartWidth}px`;
    canvas.style.height = `${chartHeight}px`;
    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.clearRect(0, 0, chartWidth, chartHeight);

    // Grid configs
    const rightAxisWidth = 75;
    const bottomAxisHeight = 25;
    const graphWidth = chartWidth - rightAxisWidth;
    const graphHeight = chartHeight - bottomAxisHeight;
    const pX = 20; // horizontal padding

    // Adjust chart area for RSI indicator
    const rsiPaneHeight = isRsiActive ? 80 : 0;
    const candleGraphHeight = graphHeight - rsiPaneHeight;

    // Find min and max price inside visible index scope ONLY of the candles
    const visibleLength = Math.min(candles.length, Math.floor(graphWidth / candleZoom));
    const startIndex = candles.length - visibleLength;
    const visibleCandles = candles.slice(startIndex);

    if (visibleCandles.length === 0) return;

    const highs = visibleCandles.map(c => c.high);
    const lows = visibleCandles.map(c => c.low);

    const candleMaxPrice = Math.max(...highs, currentPrice);
    const candleMinPrice = Math.min(...lows, currentPrice);
    const gap = (candleMaxPrice - candleMinPrice) || 10;

    // Beautiful margins letting candles render big and full
    const maxPrice = candleMaxPrice + gap * 0.08;
    const minPrice = candleMinPrice - gap * 0.08;
    const priceDiff = maxPrice - minPrice || 10;

    // Price Coordinate Converter Helpers scaled to candle area
    const getCanvasY = (price: number) => {
      return pX + (1 - (price - minPrice) / priceDiff) * (candleGraphHeight - 2 * pX);
    };

    const getPriceFromY = (y: number) => {
      return maxPrice - ((y - pX) / (candleGraphHeight - 2 * pX)) * priceDiff;
    };

    // Draw horizontal auxiliary gridlines across candles region
    const gridLinesCount = 5;
    ctx.strokeStyle = isDarkMode ? '#1e293b' : '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '10px monospace';
    ctx.fillStyle = isDarkMode ? '#64748b' : '#64748b';

    for (let i = 0; i <= gridLinesCount; i++) {
      const y = pX + (i / gridLinesCount) * (candleGraphHeight - 2 * pX);
      const gridPrice = getPriceFromY(y);

      // Grid line across chart
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(graphWidth, y);
      ctx.stroke();

      // Standard clean TradingView price tag on correct coordinate
      ctx.fillText(gridPrice.toFixed(selectedSymbol === 'BTC/USDT' ? 0 : 2), graphWidth + 6, y + 4);
    }

    // Draw Bollinger Bands (Underlay)
    if (isBollingerActive && visibleCandles.length > 0) {
      const bbPeriod = 15;
      const stdDevMultiplier = 2;
      const upperBand: number[] = [];
      const lowerBand: number[] = [];
      const basisBand: number[] = [];

      for (let i = 0; i < visibleCandles.length; i++) {
        const start = Math.max(0, i - bbPeriod + 1);
        const subset = visibleCandles.slice(start, i + 1);
        const sum = subset.reduce((acc, c) => acc + c.close, 0);
        const mean = sum / subset.length;
        basisBand.push(mean);

        const variance = subset.reduce((acc, c) => acc + Math.pow(c.close - mean, 2), 0) / subset.length;
        const stdDev = Math.sqrt(variance);

        upperBand.push(mean + stdDevMultiplier * stdDev);
        lowerBand.push(mean - stdDevMultiplier * stdDev);
      }

      // Shaded tunnel band
      ctx.fillStyle = isDarkMode ? 'rgba(99, 102, 241, 0.04)' : 'rgba(99, 102, 241, 0.02)';
      ctx.beginPath();
      visibleCandles.forEach((candle, idx) => {
        const x = pX + idx * candleZoom + candleZoom / 2;
        const y = getCanvasY(upperBand[idx]);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      for (let idx = visibleCandles.length - 1; idx >= 0; idx--) {
        const x = pX + idx * candleZoom + candleZoom / 2;
        const y = getCanvasY(lowerBand[idx]);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      // Band Borders
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      visibleCandles.forEach((candle, idx) => {
        const x = pX + idx * candleZoom + candleZoom / 2;
        ctx.lineTo(x, getCanvasY(upperBand[idx]));
      });
      ctx.stroke();

      ctx.beginPath();
      visibleCandles.forEach((candle, idx) => {
        const x = pX + idx * candleZoom + candleZoom / 2;
        ctx.lineTo(x, getCanvasY(lowerBand[idx]));
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw candlesticks & volume bars
    visibleCandles.forEach((candle, idx) => {
      const x = Math.round(pX + idx * candleZoom);
      const candleMidX = Math.round(x + candleZoom / 2);
      
      const oY = getCanvasY(candle.open);
      const cY = getCanvasY(candle.close);
      const hY = getCanvasY(candle.high);
      const lY = getCanvasY(candle.low);

      const isBullish = candle.close >= candle.open;
      
      // Professional TradingView dark-theme palette (anti-aliased sharp borders)
      const bodyColor = isBullish ? '#089981' : '#f23645'; 
      const borderColor = isBullish ? '#089981' : '#f23645';
      const wickColor = isBullish ? '#089981' : '#f23645';

      // Draw high/low wicks with pixel-sharp 1px line
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(candleMidX, Math.round(hY));
      ctx.lineTo(candleMidX, Math.round(lY));
      ctx.stroke();

      // Draw real sized TradingView candle boxes with crisp outlines
      const bodyHeight = Math.max(1, Math.abs(cY - oY));
      const bodyY = Math.min(oY, cY);
      const startX = x + 1;
      const width = Math.max(2, candleZoom - 2);

      // Body fill
      ctx.fillStyle = bodyColor;
      ctx.fillRect(startX, bodyY, width, bodyHeight);

      // Sharp border around candle body
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(startX, bodyY, width, bodyHeight);

      // Volume bars overlaid beautifully at the bottom of standard chart region
      const maxVolume = Math.max(...visibleCandles.map(c => c.volume), 1);
      const volHeight = (candle.volume / maxVolume) * 28;
      ctx.fillStyle = isBullish ? 'rgba(8, 153, 129, 0.15)' : 'rgba(242, 54, 69, 0.15)';
      ctx.fillRect(startX, candleGraphHeight - volHeight, width, volHeight);
    });

    // Draw Interactive Trendlines from Tool Drawing actions
    drawnTrendLines.forEach((line) => {
      ctx.strokeStyle = '#a855f7'; // Beautiful fuchsia trendline
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();

      // Draw small circles at anchors
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(line.x1, line.y1, 4.5, 0, Math.PI * 2);
      ctx.arc(line.x2, line.y2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Interactive Horizontal Support/Resistance levels
    drawnHorizontalLines.forEach(line => {
      const lineY = getCanvasY(line.price);
      if (lineY >= 0 && lineY <= candleGraphHeight) {
        ctx.strokeStyle = '#d946ef'; // Bright purple fuchsia
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, lineY);
        ctx.lineTo(graphWidth, lineY);
        ctx.stroke();

        // Label on left margin area
        ctx.fillStyle = '#d946ef';
        ctx.font = '8px monospace';
        ctx.fillText(`SR-LEVEL: $${line.price.toFixed(2)}`, 10, lineY - 4);
      }
    });

    // Draw Interactive Rectangle Demand/Supply Zones
    drawnRects.forEach(rect => {
      ctx.fillStyle = 'rgba(168, 85, 247, 0.15)'; // Soft violet overlay
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
      ctx.lineWidth = 1.2;
      
      const rectW = rect.x2 - rect.x1;
      const rectH = rect.y2 - rect.y1;
      
      ctx.fillRect(rect.x1, rect.y1, rectW, rectH);
      ctx.strokeRect(rect.x1, rect.y1, rectW, rectH);
    });

    // Draw active drawing drag helper (Trend lines & Rectangles)
    if (drawStart && isCrosshairActive) {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);

      if (activeDrawTool === 'trend') {
        ctx.beginPath();
        ctx.moveTo(drawStart.x, drawStart.y);
        ctx.lineTo(crosshairPos.x, crosshairPos.y);
        ctx.stroke();
      } else if (activeDrawTool === 'rect') {
        const rw = crosshairPos.x - drawStart.x;
        const rh = crosshairPos.y - drawStart.y;
        ctx.fillStyle = 'rgba(168, 85, 247, 0.08)';
        ctx.fillRect(drawStart.x, drawStart.y, rw, rh);
        ctx.strokeRect(drawStart.x, drawStart.y, rw, rh);
      }
      
      ctx.setLineDash([]);
    }

    // Draw Ultra-clean, cool dashed Pinned Target zones (DASHED price line + side price tag)
    pins.forEach(pin => {
      const pinY = getCanvasY(pin.price);
      if (pinY >= 0 && pinY <= candleGraphHeight) {
        const isGreen = pin.type === 'buy';
        const accentColor = isGreen ? '#10b981' : '#f43f5e';

        // Drawn as an elegant colored dashed line
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = isGreen ? 'rgba(16, 185, 129, 0.6)' : 'rgba(244, 63, 94, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, pinY);
        ctx.lineTo(graphWidth, pinY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Small stylish label above the line on the dynamic canvas, without obscuring boxes
        ctx.fillStyle = isDarkMode ? 'rgba(148, 163, 184, 0.85)' : 'rgba(71, 85, 105, 0.85)';
        ctx.font = '8px monospace';
        ctx.fillText(`📍 ${pin.label} (${pin.probabilityPercent}%)`, pX, pinY - 4);

        // Put the red/green level tag exactly into the price ruler (right boundary axis) so there is zero overlap!
        ctx.fillStyle = accentColor;
        ctx.fillRect(graphWidth + 2, pinY - 8, rightAxisWidth - 4, 16);
        ctx.font = 'bold 8px monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(pin.price.toFixed(selectedSymbol === 'BTC/USDT' ? 0 : 2), graphWidth + 6, pinY + 3);
      }
    });



    // Draw current active price tracker line
    const trackY = getCanvasY(currentPrice);
    if (trackY >= 0 && trackY <= candleGraphHeight) {
      ctx.strokeStyle = '#ef4444'; // Red glowing line
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, trackY);
      ctx.lineTo(graphWidth, trackY);
      ctx.stroke();

      // Glowing dot at intersection
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(graphWidth, trackY, 4, 0, Math.PI * 2);
      ctx.fill();

      // Price Box on side ruler
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(graphWidth + 2, trackY - 8, rightAxisWidth - 4, 16);
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(currentPrice.toFixed(selectedSymbol === 'BTC/USDT' ? 0 : 2), graphWidth + 6, trackY + 3);
    }

    // Crosshair Tracker drawing
    if (isCrosshairActive && crosshairPos.x < graphWidth && crosshairPos.y < candleGraphHeight) {
      ctx.strokeStyle = isDarkMode ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);

      // Vertical line
      ctx.beginPath();
      ctx.moveTo(crosshairPos.x, 0);
      ctx.lineTo(crosshairPos.x, candleGraphHeight);
      ctx.stroke();

      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(0, crosshairPos.y);
      ctx.lineTo(graphWidth, crosshairPos.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Current Price box at crosshair Y
      const hoverPrice = getPriceFromY(crosshairPos.y);
      ctx.fillStyle = isDarkMode ? '#334155' : '#475569';
      ctx.fillRect(graphWidth + 2, crosshairPos.y - 8, rightAxisWidth - 4, 16);
      ctx.font = 'bold 8.5px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(hoverPrice.toFixed(selectedSymbol === 'BTC/USDT' ? 0 : 2), graphWidth + 6, crosshairPos.y + 3);
    }

    // Render high fidelity RSI (Relative Strength Index) sub-pane
    if (isRsiActive) {
      const rsiTopY = graphHeight - 70;
      const rsiBottomY = graphHeight;
      const rsiRegionHeight = rsiBottomY - rsiTopY;

      // Draw horizontal dividing line between Chart and RSI pane
      ctx.strokeStyle = isDarkMode ? '#1e293b' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, rsiTopY - 5);
      ctx.lineTo(graphWidth, rsiTopY - 5);
      ctx.stroke();

      // Violet band for Oversold (30) of relative limits
      const y30 = rsiBottomY - (30/100) * rsiRegionHeight;
      const y70 = rsiBottomY - (70/100) * rsiRegionHeight;

      ctx.fillStyle = isDarkMode ? 'rgba(139, 92, 246, 0.04)' : 'rgba(139, 92, 246, 0.02)';
      ctx.fillRect(0, y70, graphWidth, y30 - y70);

      // Lines for thresholds
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(0, y30);
      ctx.lineTo(graphWidth, y30);
      ctx.moveTo(0, y70);
      ctx.lineTo(graphWidth, y70);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label texts
      ctx.fillStyle = 'rgba(139, 92, 246, 0.85)';
      ctx.font = '7.5px monospace';
      ctx.fillText('70 OB', graphWidth + 6, y70 + 2.5);
      ctx.fillText('30 OS', graphWidth + 6, y30 + 2.5);
      ctx.fillText('RSI (14)', 8, rsiTopY + 8);

      // RSI math lists
      const rsiPeriod = 14;
      const rsiValues: number[] = [];
      let avgGain = 0;
      let avgLoss = 0;

      for (let i = 0; i < visibleCandles.length; i++) {
        if (i === 0) {
          rsiValues.push(50);
          continue;
        }
        const delta = visibleCandles[i].close - visibleCandles[i-1].close;
        const gain = delta > 0 ? delta : 0;
        const loss = delta < 0 ? -delta : 0;

        if (i < rsiPeriod) {
          avgGain += gain;
          avgLoss += loss;
          rsiValues.push(50);
        } else if (i === rsiPeriod) {
          avgGain = avgGain / rsiPeriod;
          avgLoss = avgLoss / rsiPeriod;
          const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
          rsiValues.push(100 - (100 / (1 + rs)));
        } else {
          avgGain = (avgGain * (rsiPeriod - 1) + gain) / rsiPeriod;
          avgLoss = (avgLoss * (rsiPeriod - 1) + loss) / rsiPeriod;
          const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
          rsiValues.push(100 - (100 / (1 + rs)));
        }
      }

      // Draw the violet RSI curved path
      ctx.strokeStyle = '#8b5cf6'; // Violet line curve
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      visibleCandles.forEach((candle, idx) => {
        const x = pX + idx * candleZoom + candleZoom / 2;
        const rVal = rsiValues[idx] || 50;
        const y = rsiBottomY - (rVal / 100) * rsiRegionHeight;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }, [
    candles, 
    currentPrice, 
    pins, 
    positions, 
    chartWidth, 
    chartHeight, 
    isDarkMode, 
    candleZoom, 
    isCrosshairActive, 
    crosshairPos, 
    selectedSymbol,
    isBollingerActive,
    isRsiActive,
    drawnTrendLines,
    drawnHorizontalLines,
    drawnRects,
    drawStart,
    activeDrawTool,
    drawingObjectHistory
  ]);

  // Handle double clicking or canvas interaction to dropping a Pinned Target
  const handleCanvasInteraction = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rightAxisWidth = 75;
    const bottomAxisHeight = 25;
    const graphWidth = chartWidth - rightAxisWidth;
    const graphHeight = chartHeight - bottomAxisHeight;
    const pX = 20;

    if (x >= graphWidth || y >= graphHeight) return;

    // Resolve RSI pane
    const rsiPaneHeight = isRsiActive ? 80 : 0;
    const candleGraphHeight = graphHeight - rsiPaneHeight;

    if (y >= candleGraphHeight) return; // ignore clicking inside RSI zone

    // If trend tool is selected, clicking handles first and second anchors
    if (activeDrawTool === 'trend') {
      if (!drawStart) {
        setDrawStart({ x, y });
      } else {
        const id = `trend-${Date.now()}`;
        setDrawnTrendLines(prev => [...prev, { id, x1: drawStart.x, y1: drawStart.y, x2: x, y2: y }]);
        setDrawingObjectHistory(prev => [...prev, { type: 'trend', id }]);
        setDrawStart(null);
      }
      return;
    }

    // If hline tool is selected, drop support/resistance horizontal line
    if (activeDrawTool === 'hline') {
      const id = `hline-${Date.now()}`;
      const visibleLength = Math.min(candles.length, Math.floor(graphWidth / candleZoom));
      const startIndex = candles.length - visibleLength;
      const visibleCandles = candles.slice(startIndex);
      const highs = visibleCandles.map(c => c.high);
      const lows = visibleCandles.map(c => c.low);
      const candleMaxPrice = Math.max(...highs, currentPrice);
      const candleMinPrice = Math.min(...lows, currentPrice);
      const gap = (candleMaxPrice - candleMinPrice) || 10;
      const maxPrice = candleMaxPrice + gap * 0.08;
      const minPrice = candleMinPrice - gap * 0.08;
      const priceDiff = maxPrice - minPrice || 10;
      const clickPrice = maxPrice - ((y - pX) / (candleGraphHeight - 2 * pX)) * priceDiff;

      setDrawnHorizontalLines(prev => [...prev, { id, price: clickPrice, y }]);
      setDrawingObjectHistory(prev => [...prev, { type: 'hline', id }]);
      return;
    }

    // If rectangle (rect) supply/demand tool is selected
    if (activeDrawTool === 'rect') {
      if (!drawStart) {
        setDrawStart({ x, y });
      } else {
        const id = `rect-${Date.now()}`;
        setDrawnRects(prev => [...prev, { id, x1: drawStart.x, y1: drawStart.y, x2: x, y2: y }]);
        setDrawingObjectHistory(prev => [...prev, { type: 'rect', id }]);
        setDrawStart(null);
      }
      return;
    }

    // Otherwise, dropping a high professional price pin target
    const visibleLength = Math.min(candles.length, Math.floor(graphWidth / candleZoom));
    const startIndex = candles.length - visibleLength;
    const visibleCandles = candles.slice(startIndex);

    if (visibleCandles.length === 0) return;

    const highs = visibleCandles.map(c => c.high);
    const lows = visibleCandles.map(c => c.low);

    const candleMaxPrice = Math.max(...highs, currentPrice);
    const candleMinPrice = Math.min(...lows, currentPrice);
    const gap = (candleMaxPrice - candleMinPrice) || 10;
    const maxPrice = candleMaxPrice + gap * 0.08;
    const minPrice = candleMinPrice - gap * 0.08;
    const priceDiff = maxPrice - minPrice;

    const clickPrice = maxPrice - ((y - pX) / (candleGraphHeight - 2 * pX)) * priceDiff;

    // Establish Target Price drop
    setPinPrice(Math.round(clickPrice * 100) / 100);
    setPinNotes('');
    setPinLabel(pinType === 'buy' ? 'Support Accumulation' : 'Resistance Block');
    setIsPinModalOpen(true);
  };

  // Convert canvas pointer moving into state coords
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsCrosshairActive(true);

    const rightAxisWidth = 75;
    const bottomAxisHeight = 25;
    const graphWidth = chartWidth - rightAxisWidth;
    const graphHeight = chartHeight - bottomAxisHeight;
    const pX = 20;

    // Resolve RSI pane
    const rsiPaneHeight = isRsiActive ? 80 : 0;
    const candleGraphHeight = graphHeight - rsiPaneHeight;

    const visibleLength = Math.min(candles.length, Math.floor(graphWidth / candleZoom));
    const startIndex = candles.length - visibleLength;
    const visibleCandles = candles.slice(startIndex);

    if (visibleCandles.length === 0) return;

    const highs = visibleCandles.map(c => c.high);
    const lows = visibleCandles.map(c => c.low);

    const candleMaxPrice = Math.max(...highs, currentPrice);
    const candleMinPrice = Math.min(...lows, currentPrice);
    const gap = (candleMaxPrice - candleMinPrice) || 10;
    const maxPrice = candleMaxPrice + gap * 0.08;
    const minPrice = candleMinPrice - gap * 0.08;
    const priceDiff = maxPrice - minPrice;

    const hoverPrice = maxPrice - ((y - pX) / (candleGraphHeight - 2 * pX)) * priceDiff;

    setCrosshairPos({ x, y, price: hoverPrice });
  };

  // Undo last drawn item from active series
  const handleUndo = () => {
    if (drawingObjectHistory.length === 0) return;
    const lastItem = drawingObjectHistory[drawingObjectHistory.length - 1];
    
    // remove from history list
    setDrawingObjectHistory(prev => prev.slice(0, -1));

    // delete from specific layer
    if (lastItem.type === 'trend') {
      setDrawnTrendLines(prev => prev.filter(item => item.id !== lastItem.id));
    } else if (lastItem.type === 'hline') {
      setDrawnHorizontalLines(prev => prev.filter(item => item.id !== lastItem.id));
    } else if (lastItem.type === 'rect') {
      setDrawnRects(prev => prev.filter(item => item.id !== lastItem.id));
    }
  };

  // Create Pinned Target callback
  const createPinTarget = () => {
    const newPin: PricePin = {
      id: `pin-${Date.now()}`,
      price: pinPrice,
      type: pinType,
      label: pinLabel || 'High Conviction',
      notes: pinNotes || 'No notes defined.',
      probabilityPercent: Number(pinProbability),
      isAlertEnabled: pinAlert,
      createdAt: new Date().toISOString()
    };

    setPins(prev => [newPin, ...prev]);
    setIsPinModalOpen(false);

    // Let user earn points / achievements if they do missions
    // Quest: "Set 5 pins = $10" -> Let's give a toast or reward if they place their first pin or reach a count
    if (pins.length === 4 && !user.hasWelcomeBonus) {
      // Reward placement
    }
  };

  // Place active order execution
  const executeOrderPlacements = (e: React.FormEvent) => {
    e.preventDefault();

    let entryPrice = currentPrice;
    if (orderType === 'LIMIT') {
      entryPrice = Number(limitPrice);
    }

    if (quantity <= 0) {
      alert("Please enter a valid asset quantity.");
      return;
    }

    // Required Collateral Check
    const tradeValue = entryPrice * quantity;
    const marginCollateralNeeded = tradeValue / leverage;

    if (user.spotBalance < marginCollateralNeeded && marginMode === 'isolated') {
      alert(`Insufficient funds. This position requires $${marginCollateralNeeded.toFixed(2)} collateral, but your Spot wallet only holds $${user.spotBalance.toFixed(2)}.`);
      return;
    }

    // Create custom position state
    const orderId = `pos-${Date.now()}`;
    const newPosition: Position = {
      id: orderId,
      symbol: selectedSymbol,
      side: orderSide === 'BUY' ? 'LONG' : 'SHORT',
      entryPrice,
      leverage,
      quantity,
      marginMode,
      tpPrice: tpPrice ? Number(tpPrice) : undefined,
      slPrice: slPrice ? Number(slPrice) : undefined,
      pnl: 0,
      pnlPercentage: 0,
      isOpen: true
    };

    // Deduct collateral
    setUser(prev => ({
      ...prev,
      spotBalance: prev.spotBalance - marginCollateralNeeded
    }));

    setPositions(prev => [newPosition, ...prev]);

    // Push transactional details
    const txReceipt: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'DEPOSIT', // using custom description inline instead
      amount: marginCollateralNeeded,
      asset: selectedSymbol.split('/')[1],
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: `FUTURES_COLLATERAL_${orderId.toUpperCase()}`
    };
    txReceipt.type = 'DEPOSIT'; // Keep it stable in the database but visually annotated
    setTransactions(prev => [txReceipt, ...prev]);

    // Reset ticket inputs
    setTpPrice('');
    setSlPrice('');
  };

  // Close position handler
  const triggerClosePosition = (posId: string, customReason?: string) => {
    const positionToClose = positions.find(p => p.id === posId && p.isOpen);
    if (!positionToClose) return;

    // Refund collateral + credit active P&L
    const tradeVal = positionToClose.entryPrice * positionToClose.quantity;
    const investedCollateral = tradeVal / positionToClose.leverage;
    const closedSettlement = investedCollateral + positionToClose.pnl;

    setUser(prev => ({
      ...prev,
      spotBalance: Math.max(0, prev.spotBalance + closedSettlement)
    }));

    // Record trade history in transaction logs
    const isGain = positionToClose.pnl >= 0;
    const txHistoryItem: Transaction = {
      id: `tx-close-${Date.now()}`,
      type: isGain ? 'TRADE_PROFIT' : 'TRADE_LOSS',
      amount: Math.abs(positionToClose.pnl),
      asset: positionToClose.symbol.split('/')[1],
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      txHash: `CLOSED_POSITION_${positionToClose.side}_${customReason || 'MANUAL'}`
    };

    setTransactions(prev => [txHistoryItem, ...prev]);

    // De-activate position
    setPositions(prev => prev.map(p => p.id === posId ? { ...p, isOpen: false } : p));
  };

  const changeTimeframe = (tf: '1m' | '5m' | '15m' | '1H' | '4H' | '1D') => {
    setTimeframe(tf);
    let startPrice = 93450;
    if (selectedSymbol === 'ETH/USDT') startPrice = 3450;
    if (selectedSymbol === 'SOL/USDT') startPrice = 168.4;
    const noise = (Math.random() - 0.5) * (startPrice * 0.04);
    setCandles(generateHistoricCandles(selectedSymbol, 120, startPrice + noise));
  };

  // Prefill order input straight from a Pinned Target
  const prefillOrderFromPin = (pin: PricePin) => {
    setOrderType('LIMIT');
    setLimitPrice(pin.price);
    if (pin.type === 'buy') {
      setOrderSide('BUY');
    } else {
      setOrderSide('SELL');
    }
  };

  // Order Book simulation ticks
  const [bids, setBids] = useState<{ price: number, size: number, depth: number }[]>([]);
  const [asks, setAsks] = useState<{ price: number, size: number, depth: number }[]>([]);

  useEffect(() => {
    // Generate static-ish layout then random increments of size
    const bidsBase = Array.from({ length: 9 }).map((_, i) => ({
      price: currentPrice * (1 - (i + 1) * 0.0003),
      size: 0.1 + Math.random() * 2.8,
      depth: 0
    }));
    const asksBase = Array.from({ length: 9 }).map((_, i) => ({
      price: currentPrice * (1 + (i + 1) * 0.0003),
      size: 0.1 + Math.random() * 2.5,
      depth: 0
    }));

    // Calculate depths
    let bidAcc = 0;
    const bidsWithDepth = bidsBase.map(b => {
      bidAcc += b.size;
      return { ...b, depth: bidAcc };
    });

    let askAcc = 0;
    const asksWithDepth = asksBase.map(a => {
      askAcc += a.size;
      return { ...a, depth: askAcc };
    }).sort((a, b) => b.price - a.price);

    setBids(bidsWithDepth);
    setAsks(asksWithDepth);
  }, [currentPrice]);

  return (
    <div id="terminal-root" className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-in">
      
      {/* Top Ticker Row */}
      <div id="ticker-status-row" className={`xl:col-span-12 p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <div className="flex items-center gap-4">
          <div className="relative">
            <select
              id="symbol-selector"
              value={selectedSymbol}
              onChange={(e) => setSelectedSymbol(e.target.value)}
              className={`font-display font-bold text-sm tracking-wide bg-transparent outline-none cursor-pointer pr-6 py-1 border-r border-zinc-200 dark:border-zinc-800 leading-tight ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}
            >
              <option value="BTC/USDT">₿ BTC/USDT (Bitcoin)</option>
              <option value="ETH/USDT">Ξ ETH/USDT (Ethereum)</option>
              <option value="SOL/USDT">☉ SOL/USDT (Solana)</option>
            </select>
          </div>

          <div className="space-y-0.5">
            <span className={`text-[9px] uppercase tracking-wider block font-semibold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>LAST PRICE</span>
            <span className={`font-mono text-xs font-bold ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>
              ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="space-y-0.5">
            <span className={`text-[9px] uppercase tracking-wider block font-semibold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>24H CONVERGENCE</span>
            <span className="text-xs font-mono font-semibold text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +3.42%
            </span>
          </div>
        </div>

        {/* Sleek desktop page navigation tabs */}
        <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-900 shadow-inner">
          <button
            type="button"
            id="nv-term-chart"
            onClick={() => setTerminalTab('DESK')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
              terminalTab === 'DESK'
                ? 'bg-zinc-900 border border-zinc-800 text-emerald-400 font-extrabold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            📈 Chart & Order Desk
          </button>
          <button
            type="button"
            id="nv-term-positions"
            onClick={() => setTerminalTab('PORTFOLIO')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
              terminalTab === 'PORTFOLIO'
                ? 'bg-zinc-900 border border-zinc-800 text-emerald-400 font-extrabold shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            💼 Active Trades / Positions ({positions.filter(p => p.isOpen).length})
          </button>
        </div>

        {/* Mobile View Navigation Buttons */}
        <div id="mobile-nav-panel" className="flex md:hidden items-center gap-1.5 p-1 rounded-lg border dark:bg-zinc-950 dark:border-zinc-850 bg-zinc-100 border-zinc-200">
          {(['CHART', 'ORDER', 'BOOK', 'POSITIONS'] as const).map(tab => (
            <button
              key={tab}
              id={`tab-mob-${tab}`}
              onClick={() => setActiveTabMobile(tab)}
              className={`px-3 py-1 text-[10px] uppercase tracking-wider font-bold rounded transition-all ${
                activeTabMobile === tab 
                  ? (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-zinc-900 shadow-sm') 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1 text-zinc-400 font-mono text-[11px] bg-zinc-950 px-2.5 py-1 rounded-xl border border-zinc-850">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1"></span>
            SYS: ACTIVE | UTC-00:00
          </span>
        </div>
      </div>

      {/* Main Terminal Frame */}
      {/* 1. Terminal Left: Interactive Charts Grid & History (Dynamic col width depending on page/tab) */}
      <div id="left-terminal" className={`${terminalTab === 'DESK' ? 'xl:col-span-9' : 'xl:col-span-12'} space-y-5 ${activeTabMobile !== 'CHART' && activeTabMobile !== 'POSITIONS' ? 'hidden md:block' : ''}`}>
        
        {/* Interactive canvas chart section */}
        {(activeTabMobile === 'CHART' && terminalTab === 'DESK') && (
          <div id="chart-panel-terminal" className={`p-4 rounded-xl border relative ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-150'}`}>
            
            {/* TradingView styled Top Toolbar toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-805 pb-3 mb-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`font-display font-black tracking-tight uppercase mr-2 text-xs bg-zinc-950 px-2 py-0.5 rounded ${isDarkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  CHART
                </span>
                
                {/* Timeframe selector tabs */}
                <div className="flex items-center bg-zinc-950 rounded-lg p-0.5 border border-zinc-800 shrink-0">
                  {['1m', '5m', '15m', '1H', '4H', '1D'].map((tf) => (
                    <button
                      key={tf}
                      id={`tf-${tf}`}
                      type="button"
                      onClick={() => changeTimeframe(tf as any)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-md tracking-wider transition-all uppercase ${
                        timeframe === tf
                          ? 'bg-zinc-800 text-emerald-400 font-extrabold shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                <div className="w-px h-4 bg-zinc-800 mx-1 hidden sm:block"></div>

                {/* Indicator buttons */}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsBollingerActive(!isBollingerActive)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all flex items-center gap-1 ${
                      isBollingerActive
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-550/20'
                        : 'bg-transparent text-zinc-500 border-zinc-800'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isBollingerActive ? 'bg-indigo-400' : 'bg-zinc-600'}`}></span>
                    Bbands (15, 2)
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsRsiActive(!isRsiActive)}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all flex items-center gap-1 ${
                      isRsiActive
                        ? 'bg-violet-500/10 text-violet-400 border-violet-550/20'
                        : 'bg-transparent text-zinc-500 border-zinc-800'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isRsiActive ? 'bg-violet-400' : 'bg-zinc-600'}`}></span>
                    RSI (14)
                  </button>
                </div>
              </div>

              {/* Utility tools on the right */}
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex items-center gap-1 text-[10px] text-zinc-500 font-mono">
                  <span>Double-Click canvas to drop price targets</span>
                </div>
                {/* Scale buttons */}
                <div className="flex items-center bg-zinc-950 rounded-lg p-0.5 border border-zinc-800">
                  <button 
                    id="zoom-in" 
                    type="button"
                    onClick={() => setCandleZoom(prev => Math.min(18, prev + 1))}
                    className="px-2 py-0.5 text-zinc-400 hover:text-white text-[11px] font-extrabold"
                    title="Zoom In"
                  >
                    +
                  </button>
                  <span className="text-[9px] text-zinc-600 px-1 select-none font-mono font-bold">Zoom</span>
                  <button 
                    id="zoom-out" 
                    type="button"
                    onClick={() => setCandleZoom(prev => Math.max(4, prev - 1))}
                    className="px-2 py-0.5 text-zinc-400 hover:text-white text-[11px] font-extrabold"
                    title="Zoom Out"
                  >
                    -
                  </button>
                </div>
              </div>
            </div>

            {/* TradingView Layout splitting: Sidebar Drawing strip on Left, Canvas on Right */}
            <div id="tradingview-canvas-wrapper" className="flex items-stretch gap-2.5 bg-zinc-950 rounded-xl overflow-hidden border border-zinc-805">
                     {/* Left sidebar: Pro Drawing Tool strip */}
              <div id="tv-vertical-toolbar" className="w-[45px] shrink-0 bg-zinc-950 border-r border-zinc-900 p-1 flex flex-col items-center justify-between self-stretch select-none">
                <div className="space-y-2 flex flex-col items-center pt-2 w-full">
                  
                  {/* Selector cursor tool */}
                  <button
                    type="button"
                    onClick={() => { setActiveDrawTool('cursor'); setDrawStart(null); }}
                    title="Crosshair mode"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                      activeDrawTool === 'cursor'
                        ? 'bg-zinc-900 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    ✛
                  </button>

                  {/* Trendline tool brush */}
                  <button
                    type="button"
                    onClick={() => { setActiveDrawTool('trend'); setDrawStart(null); }}
                    title="Draw Trend Line (Click twice on canvas to start & end)"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs font-mono font-extrabold relative ${
                      activeDrawTool === 'trend'
                        ? 'bg-zinc-900 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    ╱ {drawStart && activeDrawTool === 'trend' && <span className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-violet-500 rounded-full animate-ping"></span>}
                  </button>

                  {/* Horizontal line tool */}
                  <button
                    type="button"
                    onClick={() => { setActiveDrawTool('hline'); setDrawStart(null); }}
                    title="Add Horizontal Support/Resistance (Click anywhere on chart)"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs font-mono font-extrabold relative ${
                      activeDrawTool === 'hline'
                        ? 'bg-zinc-900 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    ―
                  </button>

                  {/* Demand/Supply Rectangle Zone tool */}
                  <button
                    type="button"
                    onClick={() => { setActiveDrawTool('rect'); setDrawStart(null); }}
                    title="Draw Demand/Supply Rectangle Zone"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs font-mono font-extrabold relative ${
                      activeDrawTool === 'rect'
                        ? 'bg-zinc-900 text-emerald-400 border border-emerald-500/30'
                        : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                    }`}
                  >
                    ▭ {drawStart && activeDrawTool === 'rect' && <span className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-violet-500 rounded-full animate-ping"></span>}
                  </button>

                  <div className="w-5 h-px bg-zinc-900 my-1"></div>

                  {/* Fibonacci Overlay tool indicator */}
                  <button
                    type="button"
                    onClick={() => {
                      const top = 120;
                      const bottom = 300;
                      const baseId = `fib-${Date.now()}`;
                      setDrawnTrendLines(prev => [
                        ...prev, 
                        { id: `${baseId}-1`, x1: 50, y1: top, x2: chartWidth - 100, y2: top },
                        { id: `${baseId}-2`, x1: 50, y1: bottom, x2: chartWidth - 100, y2: bottom },
                        { id: `${baseId}-3`, x1: 120, y1: top + (bottom-top)*0.382, x2: chartWidth - 120, y2: top + (bottom-top)*0.382 },
                        { id: `${baseId}-4`, x1: 120, y1: top + (bottom-top)*0.5, x2: chartWidth - 120, y2: top + (bottom-top)*0.5 },
                        { id: `${baseId}-5`, x1: 120, y1: top + (bottom-top)*0.618, x2: chartWidth - 120, y2: top + (bottom-top)*0.618 }
                      ]);
                      setDrawingObjectHistory(prev => [
                        ...prev,
                        { type: 'trend', id: `${baseId}-1` },
                        { type: 'trend', id: `${baseId}-2` },
                        { type: 'trend', id: `${baseId}-3` },
                        { type: 'trend', id: `${baseId}-4` },
                        { type: 'trend', id: `${baseId}-5` }
                      ]);
                    }}
                    title="Overlay Fibonacci retracement guides"
                    className="w-8 h-8 rounded-lg flex flex-col items-center justify-center text-[8px] font-bold text-zinc-500 hover:bg-zinc-900 hover:text-white"
                  >
                    <span>𝌆</span>
                    <span className="text-[7px]">FIB</span>
                  </button>

                  {/* Measuring ruler tool toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      setCandleZoom(14);
                    }}
                    title="Scale Ruler"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] text-zinc-500 hover:bg-zinc-900 hover:text-white"
                  >
                    📏
                  </button>
                </div>

                {/* Undo & Trash tools at the bottom */}
                <div className="pb-2 w-full flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={drawingObjectHistory.length === 0}
                    title="Undo Last Drawing Item"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all font-mono font-bold text-xs ${
                      drawingObjectHistory.length > 0
                        ? 'text-zinc-300 hover:bg-zinc-900 hover:text-white cursor-pointer'
                        : 'text-zinc-750 cursor-not-allowed opacity-40'
                    }`}
                  >
                    ↰
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawnTrendLines([]);
                      setDrawnHorizontalLines([]);
                      setDrawnRects([]);
                      setDrawingObjectHistory([]);
                      setPins([]);
                      setDrawStart(null);
                    }}
                    title="Clear All Drawings & Pins"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-rose-500/10 hover:text-rose-500 text-zinc-650 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* The high-precision chart canvas, taking up remaining room inside wrapper */}
              <div ref={containerRef} className="flex-1 relative overflow-hidden select-none">
                <canvas
                  id="interactive-canvas"
                  ref={canvasRef}
                  width={chartWidth}
                  height={chartHeight}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setIsCrosshairActive(false)}
                  onClick={handleCanvasInteraction}
                  className="cursor-crosshair w-full block bg-zinc-950"
                  style={{ touchAction: 'none' }}
                />
              </div>
            </div>

            {/* Bottom clean instruction bars */}
            <div className="pt-2 flex items-center justify-between text-[9px] text-zinc-500 font-mono">
              <span>📍 Clicking interactive trendline tool plots start / end anchors directly</span>
              <span>Konnectly Professional TradingEngine Core v4.1 (Isolated Sandbox)</span>
            </div>
          </div>
        )}

        {/* Live Order book (integrated inside left-terminal under the chart on desktop, or as its own tab on mobile) */}
        {((terminalTab === 'DESK' && activeTabMobile === 'CHART') || activeTabMobile === 'BOOK') && (
          <div id="order-book-nested-panel" className={`p-5 rounded-xl border flex flex-col justify-between ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} ${terminalTab === 'DESK' && activeTabMobile !== 'BOOK' ? 'hidden md:flex' : ''}`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-zinc-150 dark:border-zinc-805 pb-2">
                <span className={`font-semibold text-sm ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>Live Order Book</span>
                <span className="text-[10px] text-emerald-500 font-mono font-bold uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded">100ms High-Freq Tick</span>
              </div>

              {/* Side-by-Side Grid Layout: Exquisite responsive view */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                {/* Asks (Sells) - Left column */}
                <div id="ob-asks-nested-container" className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-rose-500/95 uppercase select-none pb-1.5 border-b border-zinc-150 dark:border-zinc-805 tracking-wider">
                    <span>Ask Offers (Sell Wall)</span>
                    <span className="text-right">Total Depth</span>
                  </div>
                  <div className="grid grid-cols-3 text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-semibold pb-1">
                    <span>Price (USDT)</span>
                    <span className="text-right">Size ({selectedSymbol.split('/')[0]})</span>
                    <span className="text-right">Depth</span>
                  </div>
                  <div id="ob-nested-asks" className="space-y-1 font-mono text-[10.5px]">
                    {asks.slice(0, 7).map((ask, i) => (
                      <div key={i} className="grid grid-cols-3 relative">
                        <div className="absolute right-0 top-0 h-full bg-rose-500/5 rounded-l" style={{ width: `${(ask.depth / (asks[0]?.depth || 1)) * 100}%` }}></div>
                        <span className="text-rose-500 font-semibold z-10">${ask.price.toFixed(selectedSymbol === "BTC/USDT" ? 0 : 2)}</span>
                        <span className="text-right text-zinc-400 z-10">{ask.size.toFixed(3)}</span>
                        <span className="text-right text-zinc-400 z-10">{ask.depth.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bids (Buys) - Right column */}
                <div id="ob-bids-nested-container" className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-emerald-500/95 uppercase select-none pb-1.5 border-b border-zinc-150 dark:border-zinc-805 tracking-wider">
                    <span>Bid Offers (Buy Wall)</span>
                    <span className="text-right">Total Depth</span>
                  </div>
                  <div className="grid grid-cols-3 text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-semibold pb-1">
                    <span>Price (USDT)</span>
                    <span className="text-right">Size ({selectedSymbol.split('/')[0]})</span>
                    <span className="text-right">Depth</span>
                  </div>
                  <div id="ob-nested-bids" className="space-y-1 font-mono text-[10.5px]">
                    {bids.slice(0, 7).map((bid, i) => (
                      <div key={i} className="grid grid-cols-3 relative">
                        <div className="absolute right-0 top-0 h-full bg-emerald-500/5 rounded-l" style={{ width: `${(bid.depth / (bids[bids.length - 1]?.depth || 1)) * 100}%` }}></div>
                        <span className="text-emerald-500 font-semibold z-10">${bid.price.toFixed(selectedSymbol === "BTC/USDT" ? 0 : 2)}</span>
                        <span className="text-right text-zinc-400 z-10">{bid.size.toFixed(3)}</span>
                        <span className="text-right text-zinc-400 z-10">{bid.depth.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Spread and Index Mid-price Banner */}
              <div className="py-2.5 px-4 rounded-xl dark:bg-zinc-950 bg-zinc-50 border dark:border-zinc-850 border-zinc-200 flex flex-wrap items-center justify-between font-mono text-xs gap-3">
                <span className="text-zinc-400">Live Index Mid-Price:</span>
                <span className={`text-base font-extrabold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                  ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-zinc-400">Spread: <span className="text-emerald-500 font-black">$0.05 (0.01%)</span></span>
              </div>
            </div>

            <div className="pt-3 text-center leading-normal border-t border-dashed dark:border-zinc-805 border-zinc-150 text-[10px] text-zinc-500">
              High-frequency micro-convergence order depths calculated in real-time.
            </div>
          </div>
        )}

        {/* Positions and Orders tabs */}
        {(activeTabMobile === 'POSITIONS' || terminalTab === 'PORTFOLIO') && (
          <div id="position-tabs-panel" className={`p-5 rounded-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="flex items-center justify-between mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>Open Futures Contracts / Positions</h4>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>
                {positions.filter(p => p.isOpen).length} Active Trade(s)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDarkMode ? 'border-zinc-800 text-zinc-500' : 'border-zinc-250 text-zinc-400'} uppercase font-mono text-[10px]`}>
                    <th className="pb-2">Contract</th>
                    <th className="pb-2">Margin Lever</th>
                    <th className="pb-2">Direction</th>
                    <th className="pb-2">Entry Price</th>
                    <th className="pb-2">Current Tick</th>
                    <th className="pb-2">Bracket (TP / SL)</th>
                    <th className="pb-2">Unrealized PNL ($)</th>
                    <th className="pb-2 text-right">Liquidation close</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {positions.filter(p => p.isOpen).length > 0 ? (
                    positions.filter(p => p.isOpen).map(pos => {
                      const isUp = pos.pnl >= 0;
                      return (
                        <tr key={pos.id} className={isDarkMode ? 'text-zinc-300 animate-fade-in' : 'text-zinc-700 animate-fade-in'}>
                          <td className="py-2.5 font-bold">{pos.symbol}</td>
                          <td className="py-2.5 font-mono text-[11px]">{pos.marginMode.toUpperCase()} ({pos.leverage}x)</td>
                          <td className="py-2.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              pos.side === 'LONG' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                            }`}>
                              {pos.side}
                            </span>
                          </td>
                          <td className="py-2.5 font-mono font-medium">${pos.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="py-2.5 font-mono font-medium">${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="py-2.5 font-mono text-[11px] text-zinc-400">
                            {pos.tpPrice ? `TP: $${pos.tpPrice}` : 'TP: -'} <br />
                            {pos.slPrice ? `SL: $${pos.slPrice}` : 'SL: -'}
                          </td>
                          <td className={`py-2.5 font-mono font-bold text-sm ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isUp ? '+' : ''}${pos.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({pos.pnlPercentage.toFixed(2)}%)
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              id={`close-${pos.id}`}
                              onClick={() => triggerClosePosition(pos.id)}
                              className="px-3 py-1 bg-rose-500 hover:bg-rose-600 text-xs font-semibold text-white rounded-lg active:scale-95 transition-all"
                            >
                              Market Close
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-zinc-500 text-xs">
                        No active leveraged trades open. Use the Ticket form on the side to place Spot/Futures orders.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 2. Order Ticket and Order Book Column (3 cols each) or mobile panels */}
      
      {/* Dedicated Trade Actions Sidebar Panel */}
      <div id="trade-actions-sidebar-container" className={`xl:col-span-3 ${terminalTab === 'PORTFOLIO' ? 'xl:hidden' : ''} ${activeTabMobile !== 'ORDER' ? 'hidden xl:block' : ''}`}>
        <form onSubmit={executeOrderPlacements} className={`p-5 rounded-xl border flex flex-col justify-between h-full space-y-4 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b dark:border-zinc-850 border-zinc-150 pb-2">
              <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-zinc-200' : 'text-zinc-850'}`}>Trade Actions</h4>
              <span className="text-[10px] text-emerald-500 font-mono font-black uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded">Active Side</span>
            </div>

            {/* Buy vs Sell selection tabs */}
            <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-950 border dark:border-zinc-850 border-zinc-200">
              <button
                type="button"
                id="btn-buy-side"
                onClick={() => setOrderSide('BUY')}
                className={`py-1.5 text-xs font-bold uppercase rounded-md transition-all ${
                  orderSide === 'BUY' 
                    ? 'bg-emerald-500 text-white shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Buy (Long)
              </button>
              <button
                type="button"
                id="btn-sell-side"
                onClick={() => setOrderSide('SELL')}
                className={`py-1.5 text-xs font-bold uppercase rounded-md transition-all ${
                  orderSide === 'SELL' 
                    ? 'bg-rose-500 text-white shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Sell (Short)
              </button>
            </div>

            {/* Order types selection */}
            <div className="flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                id="tab-o-market"
                onClick={() => setOrderType('MARKET')}
                className={`pb-1 border-b-2 transition-all ${orderType === 'MARKET' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
              >
                Market Order
              </button>
              <button
                type="button"
                id="tab-o-limit"
                onClick={() => setOrderType('LIMIT')}
                className={`pb-1 border-b-2 transition-all ${orderType === 'LIMIT' ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
              >
                Limit Entry Order
              </button>
            </div>

            {/* Price Inputs */}
            {orderType === 'LIMIT' ? (
              <div className="space-y-1">
                <label className={`text-[10px] font-bold block uppercase tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Limit Price (USD)</label>
                <div className={`flex items-center border rounded-xl p-2 ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                  <input
                    type="number"
                    id="input-limit-price"
                    value={limitPrice}
                    step="0.01"
                    onChange={(e) => setLimitPrice(Number(e.target.value))}
                    className="bg-transparent text-sm w-full outline-none font-mono text-white"
                  />
                  <span className="text-xs text-zinc-500 font-mono">USDT</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <label className={`text-[10px] font-bold block uppercase tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Market Entry Trigger</label>
                <div className={`p-2.5 rounded-xl text-center text-xs text-zinc-400 leading-normal border border-dashed ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                  Instantly executed at the nearest seller bid: <span className="font-mono font-semibold text-white">${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            )}

            {/* Contract Quantity */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Contract Quantity</label>
                <span className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Max: {(user.spotBalance * leverage / currentPrice).toFixed(3)} {selectedSymbol.split('/')[0]}
                </span>
              </div>
              <div className={`flex items-center border rounded-xl p-2 ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                <input
                  type="number"
                  id="input-quantity"
                  value={quantity}
                  step="0.001"
                  min="0.001"
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="bg-transparent text-sm w-full outline-none font-mono text-white"
                />
                <span className="text-xs text-zinc-500 font-mono">{selectedSymbol.split('/')[0]}</span>
              </div>
            </div>

            {/* Futures Leverage Slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <span>Contract Leverage</span>
                <span className="text-amber-500 font-mono font-bold text-xs">{leverage}x Slider</span>
              </div>
              <input
                type="range"
                min="1"
                max="125"
                value={leverage}
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full h-1.5 rounded-lg bg-zinc-700 appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="grid grid-cols-5 text-[9px] font-bold font-mono text-zinc-500 text-center">
                <span>1x</span>
                <span>25x</span>
                <span>50x</span>
                <span>100x</span>
                <span>125x</span>
              </div>
            </div>

            {/* TP/SL Brackets */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Take Profit (TP)</label>
                <input
                  type="number"
                  id="order-tp"
                  placeholder="Optional"
                  value={tpPrice}
                  onChange={(e) => setTpPrice(e.target.value)}
                  className={`w-full p-2 text-xs font-mono rounded-xl border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Stop Loss (SL)</label>
                <input
                  type="number"
                  id="order-sl"
                  placeholder="Optional"
                  value={slPrice}
                  onChange={(e) => setSlPrice(e.target.value)}
                  className={`w-full p-2 text-xs font-mono rounded-xl border outline-none ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'}`}
                />
              </div>
            </div>

            {/* Quick pre-fill lists via existing color pins */}
            {pins.length > 0 && (
              <div className="space-y-1 pt-1.5">
                <span className={`text-[9px] uppercase tracking-wider block font-bold ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Auto-Fill Level From pins
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                  {pins.slice(0, 4).map(pin => (
                    <button
                      key={pin.id}
                      type="button"
                      id={`auto-pin-${pin.id}`}
                      onClick={() => prefillOrderFromPin(pin)}
                      className={`text-[9px] px-2 py-1 rounded border flex items-center gap-1 font-semibold hover:border-emerald-500/50 ${
                        pin.type === 'buy' ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-500' : 'bg-rose-500/5 border-rose-500/15 text-rose-500'
                      }`}
                    >
                      ${pin.price} ({pin.label})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-3 border-t dark:border-zinc-850 border-zinc-150">
            <div className="space-y-1.5 text-xs text-zinc-400">
              <div className="flex justify-between">
                <span>Trade Value:</span>
                <span className="font-mono text-white font-semibold">
                  ${((orderType === 'LIMIT' ? limitPrice : currentPrice) * quantity).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Required Collateral:</span>
                <span className="font-mono text-emerald-500 font-bold">
                  ${(((orderType === 'LIMIT' ? limitPrice : currentPrice) * quantity) / leverage).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <button
              type="submit"
              id="order-ticket-submit"
              className={`w-full py-3 text-xs uppercase tracking-wider font-extrabold rounded-xl text-white transition-all active:scale-95 shadow-md ${
                orderSide === 'BUY' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
              }`}
            >
              Open Leveraged Position
            </button>
          </div>
        </form>
      </div>



      {/* Pin placement modal overlay */}
      {isPinModalOpen && (
        <div id="pin-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="card w-full max-w-sm p-6 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4 animate-fade-in text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
              <h3 className="text-sm font-display font-bold tracking-tight">Set Price Pin Level</h3>
              <button 
                id="close-pin-modal" 
                onClick={() => setIsPinModalOpen(false)} 
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Selected Coordinates:</span>
                <span className="font-mono font-bold text-amber-500 text-sm">${pinPrice} USDT</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-normal">
                This places a color-coded horizontal alert target directly on your HTML5 interactive charting system. Use it to coordinate perfect limit entries.
              </p>
            </div>

            {/* Pin direction (buy vs sell) */}
            <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-950 border border-zinc-850">
              <button
                type="button"
                id="pin-buy"
                onClick={() => { setPinType('buy'); setPinLabel('Support Buy Re-test'); }}
                className={`py-1 text-xs font-bold rounded ${
                  pinType === 'buy' ? 'bg-emerald-500 text-white' : 'text-zinc-400'
                }`}
              >
                Buy Pin (Green)
              </button>
              <button
                type="button"
                id="pin-sell"
                onClick={() => { setPinType('sell'); setPinLabel('Resistance Sell Block'); }}
                className={`py-1 text-xs font-bold rounded ${
                  pinType === 'sell' ? 'bg-rose-500 text-white' : 'text-zinc-400'
                }`}
              >
                Sell Pin (Red)
              </button>
            </div>

            {/* Custom description Label */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Target Label/Descr</label>
              <input
                type="text"
                id="pin-label-input"
                className="w-full p-2 text-xs bg-zinc-950 outline-none rounded-xl border border-zinc-850 text-white font-semibold"
                value={pinLabel}
                onChange={(e) => setPinLabel(e.target.value)}
              />
            </div>

            {/* Probability slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                <span>Est. Probability %</span>
                <span className="text-emerald-500 font-mono font-bold">{pinProbability}% probability</span>
              </div>
              <input
                type="range"
                className="w-full h-1 bg-zinc-700 accent-emerald-500 cursor-pointer rounded"
                min="10"
                max="100"
                value={pinProbability}
                onChange={(e) => setPinProbability(Number(e.target.value))}
              />
            </div>

            {/* Notes detailed input */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Confidence Notes</label>
              <textarea
                id="pin-notes-input"
                className="w-full p-2 text-xs bg-zinc-950 outline-none rounded-xl border border-zinc-850 text-white font-medium h-14 resize-none"
                placeholder="Institutional buy-wall notes, Fibonacci coordinate values..."
                value={pinNotes}
                onChange={(e) => setPinNotes(e.target.value)}
              />
            </div>

            {/* Trigger 1-click alert switcher */}
            <label className="flex items-center gap-2 cursor-pointer text-xs select-none p-1 bg-zinc-950/40 rounded border border-zinc-850">
              <input
                type="checkbox"
                id="pin-alert-check"
                checked={pinAlert}
                onChange={(e) => setPinAlert(e.target.checked)}
                className="accent-emerald-500 rounded"
              />
              <span className="text-zinc-300">Set Sound Notification Alert on Hit</span>
            </label>

            {/* Confirm buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                id="pin-modal-cancel"
                onClick={() => setIsPinModalOpen(false)}
                className="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                id="pin-modal-confirm"
                onClick={createPinTarget}
                className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-xs font-bold rounded-xl"
              >
                Place price pin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
