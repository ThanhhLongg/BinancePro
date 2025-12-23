
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ComposedChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer, 
  Area, 
  ReferenceLine,
  Bar,
  Cell,
  Dot
} from 'recharts';
import { Token } from '../types';

const MOCK_TOKEN_DATA: Record<string, Token> = {
  'BTC': {
    id: '1', symbol: 'BTC', name: 'Bitcoin', price: 89490.00, change24h: 1.25,
    volume: '234.55K', marketCap: '1.2T', high24h: 91000.00, low24h: 88000.50,
    support: 87548.50, resistance: 89887.90, futuresPrice: 89552.03, trend: 'BULLISH'
  },
  'ETH': {
    id: '2', symbol: 'ETH', name: 'Ethereum', price: 3029.75, change24h: -0.52,
    volume: '15.8B', marketCap: '410.5B', high24h: 3150.00, low24h: 2990.25,
    support: 2950.00, resistance: 3080.00, futuresPrice: 3044.90, trend: 'SIDEWAYS'
  }
};

const TIMEFRAME_MAP: Record<string, number> = {
  '1m': 60 * 1000,
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
};

// --- REAL-TIME TECHNICAL INDICATOR LOGIC ---
const calculateIndicators = (data: any[]) => {
  if (data.length === 0) return [];
  const results: any[] = [];
  for (let i = 0; i < data.length; i++) {
    const item = { ...data[i] };
    const slice20 = data.slice(Math.max(0, i - 19), i + 1);
    item.sma = slice20.reduce((acc, d) => acc + d.close, 0) / (slice20.length || 1);
    
    const slice9 = data.slice(Math.max(0, i - 8), i + 1);
    const h9 = Math.max(...slice9.map(d => d.high));
    const l9 = Math.min(...slice9.map(d => d.low));
    item.tenkan = (h9 + l9) / 2;
    
    const slice26 = data.slice(Math.max(0, i - 25), i + 1);
    const h26 = Math.max(...slice26.map(d => d.high));
    const l26 = Math.min(...slice26.map(d => d.low));
    item.kijun = (h26 + l26) / 2;
    
    item.spanA = (item.tenkan + item.kijun) / 2;
    const slice52 = data.slice(Math.max(0, i - 51), i + 1);
    const h52 = Math.max(...slice52.map(d => d.high));
    const l52 = Math.min(...slice52.map(d => d.low));
    item.spanB = (h52 + l52) / 2;
    
    item.candleRange = [Math.min(item.open, item.close), Math.max(item.open, item.close)];
    results.push(item);
  }
  return results;
};

// --- TRADINGVIEW STYLE PRICE BADGE ON Y-AXIS ---
const PriceBadge = ({ viewBox, value, color, label }: any) => {
  const { x, y, width: vbWidth = 0 } = viewBox;
  const badgeWidth = 85;
  const badgeHeight = 22;
  const labelWidth = label ? 85 : 0;
  const paddingRight = 12; // space from chart edge
  // Anchor the whole badge group to the far right of the chart area when possible
  const translateX = typeof vbWidth === 'number' && vbWidth > 0 ? x + vbWidth - (badgeWidth + labelWidth + paddingRight) : x;
  
  return (
    <g transform={`translate(${translateX}, ${y - badgeHeight / 2})`}>
      {/* Label Box (Outside Chart Area to the Right) */}
      {label && (
        <rect 
          x={badgeWidth + 6} 
          y="0" 
          width={labelWidth} 
          height={badgeHeight} 
          fill={color} 
          rx="1"
        />
      )}
      {label && (
        <text 
          x={badgeWidth + 6 + labelWidth / 2} 
          y={badgeHeight / 2} 
          fill="white" 
          fontSize="10" 
          fontWeight="900" 
          textAnchor="middle" 
          dominantBaseline="middle"
          style={{ pointerEvents: 'none' }}
        >
          {label}
        </text>
      )}
      {/* Price Badge (On Axis) */}
      <rect 
        x="0" 
        y="0" 
        width={badgeWidth} 
        height={badgeHeight} 
        fill={color} 
        rx="1"
      />
      <text 
        x={badgeWidth / 2} 
        y={badgeHeight / 2} 
        fill={color === '#fcd535' ? 'black' : 'white'} 
        fontSize="11" 
        fontWeight="900" 
        textAnchor="middle" 
        dominantBaseline="middle" 
        fontFamily="monospace"
        style={{ pointerEvents: 'none' }}
      >
        {value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </text>
    </g>
  );
};

const CandlestickShape = (props: any) => {
  const { x, y, width, height, open, close, high, low, fill } = props;
  if (x === undefined || y === undefined || height === undefined) return null;
  const candleWidth = width * 0.8;
  const candleX = x + (width - candleWidth) / 2;
  const centerX = x + width / 2;
  const priceBodyDiff = Math.abs(open - close) || 0.0001;
  const pixelsPerUnit = height / priceBodyDiff;
  const wickTop = y - ((high - Math.max(open, close)) * pixelsPerUnit);
  const wickBottom = y + height + ((Math.min(open, close) - low) * pixelsPerUnit);
  return (
    <g>
      <line x1={centerX} y1={wickTop} x2={centerX} y2={wickBottom} stroke={fill} strokeWidth={1.2} />
      <rect x={candleX} y={y} width={candleWidth} height={Math.max(height, 1)} fill={fill} stroke={fill} strokeWidth={0} />
    </g>
  );
};

const TokenDetail: React.FC = () => {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const initialToken = MOCK_TOKEN_DATA[symbol || 'BTC'] || MOCK_TOKEN_DATA['BTC'];
  
  const [timeframe, setTimeframe] = useState('15m');
  const [masterData, setMasterData] = useState<any[]>([]);
  const [currentPrice, setCurrentPrice] = useState(initialToken.price);
  const [zoomLevel, setZoomLevel] = useState(60);
  const [panOffset, setPanOffset] = useState(0);
  
  const [activeIndicators, setActiveIndicators] = useState({
    sr: true, sma: true, bb: false, cloud: true, rsi: false, macd: false
  });

  const tickIntervalRef = useRef<number | null>(null);
  const lastCandleTimeRef = useRef<number>(0);
  const isDragging = useRef(false);
  const lastMouseX = useRef(0);

  const formatTimeByTF = (date: Date, tf: string) => {
    if (tf === '1d') return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const generateRawCandle = (prevClose: number, isInitial = false) => {
    const open = prevClose;
    const volatility = isInitial ? 0.012 : 0.002; 
    const change = (Math.random() - 0.5) * (open * volatility);
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * (open * 0.0015);
    const low = Math.min(open, close) - Math.random() * (open * 0.0015);
    return { open, close, high, low, volume: Math.random() * 8000 + 400 };
  };

  useEffect(() => {
    let lastPrice = initialToken.price;
    const initialSet = [];
    const now = Date.now();
    const intervalMs = TIMEFRAME_MAP[timeframe];
    for (let i = 400; i >= 0; i--) {
      const candleTime = now - i * intervalMs;
      const candle = generateRawCandle(lastPrice, true);
      initialSet.push({
        timestamp: candleTime,
        time: formatTimeByTF(new Date(candleTime), timeframe),
        ...candle
      });
      lastPrice = candle.close;
    }
    setMasterData(initialSet);
    setCurrentPrice(lastPrice);
    lastCandleTimeRef.current = initialSet[initialSet.length - 1].timestamp;

    if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    tickIntervalRef.current = window.setInterval(() => {
      const currentTime = Date.now();
      setMasterData(prev => {
        if (prev.length === 0) return prev;
        const data = [...prev];
        const lastIndex = data.length - 1;
        const last = { ...data[lastIndex] };
        const interval = TIMEFRAME_MAP[timeframe];

        if (currentTime - lastCandleTimeRef.current >= interval) {
          const newCandleBase = generateRawCandle(last.close, false);
          const newTimestamp = lastCandleTimeRef.current + interval;
          lastCandleTimeRef.current = newTimestamp;
          return [...data, {
            timestamp: newTimestamp,
            time: formatTimeByTF(new Date(newTimestamp), timeframe),
            ...newCandleBase
          }];
        }

        // Real-time ticking: cập nhật nến hiện tại
        const tickChange = (Math.random() - 0.5) * (last.close * 0.0004);
        last.close += tickChange;
        last.high = Math.max(last.high, last.close);
        last.low = Math.min(last.low, last.close);
        setCurrentPrice(last.close);
        data[lastIndex] = last;
        return data;
      });
    }, 1000);
    return () => { if (tickIntervalRef.current) clearInterval(tickIntervalRef.current); };
  }, [symbol, timeframe]);

  const dataWithIndicators = useMemo(() => calculateIndicators(masterData), [masterData]);
  const visibleData = useMemo(() => {
    if (dataWithIndicators.length === 0) return [];
    const end = dataWithIndicators.length - panOffset;
    const start = Math.max(0, end - zoomLevel);
    return dataWithIndicators.slice(start, end);
  }, [dataWithIndicators, zoomLevel, panOffset]);

  const lastData = dataWithIndicators[dataWithIndicators.length - 1] || {};

  return (
    <div className="flex flex-col h-full bg-[#0b0e11] overflow-hidden text-[#d1d4dc]">
      {/* Header Panel */}
      <div className="bg-[#181a20] border-b border-[#2b3139] px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/')} className="hover:bg-[#2b3139] p-2 rounded text-[#848e9c] transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-white">{initialToken.symbol}USDT</span>
              <span className="text-[10px] bg-[#2b3139] text-[#848e9c] px-1 rounded font-bold uppercase tracking-tight">Futures</span>
            </div>
            <span className={`text-2xl font-mono font-black tracking-tight ${currentPrice >= initialToken.price ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
              ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex gap-1 ml-6 bg-[#0b0e11] p-0.5 rounded border border-[#2b3139]">
            {['1m', '5m', '15m', '1h', '4h', '1d'].map(tf => (
              <button key={tf} onClick={() => { setTimeframe(tf); setPanOffset(0); }} className={`px-3 py-1 text-[11px] font-bold rounded transition-all ${timeframe === tf ? 'bg-[#2f80ed] text-white shadow-sm' : 'text-[#848e9c] hover:text-white'}`}>
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6 text-[11px] font-black uppercase tracking-widest relative z-40">
          {Object.entries(activeIndicators).map(([key, value]) => (
            <button 
              key={key} 
              onClick={() => setActiveIndicators(prev => ({...prev, [key]: !value}))}
              className={`transition-all cursor-pointer pointer-events-auto select-none ${value ? 'text-[#0ecb81]' : 'text-[#848e9c] opacity-50'}`}
            >
              {key === 'sr' ? 'S/R' : key}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart Section */}
      <div 
        className="flex-1 relative cursor-crosshair select-none flex flex-col overflow-hidden"
        onWheel={(e) => {
          e.preventDefault();
          if (e.deltaY < 0) setZoomLevel(prev => Math.max(10, prev - 2));
          else setZoomLevel(prev => Math.min(300, prev + 2));
        }}
        onMouseDown={(e) => { isDragging.current = true; lastMouseX.current = e.clientX; }}
        onMouseMove={(e) => {
          if (!isDragging.current) return;
          const deltaX = e.clientX - lastMouseX.current;
          if (Math.abs(deltaX) > 2) {
            setPanOffset(prev => Math.min(masterData.length - zoomLevel, Math.max(0, prev + Math.round(deltaX * 0.4))));
            lastMouseX.current = e.clientX;
          }
        }}
        onMouseUp={() => { isDragging.current = false; }}
        onMouseLeave={() => { isDragging.current = false; }}
      >
        {/* Legend Overlay exactly as image */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 pointer-events-none">
          <div className="bg-[#181a20]/90 backdrop-blur-md p-4 rounded-lg border border-[#2b3139] shadow-2xl min-w-[160px]">
            <div className="text-[#848e9c] text-[10px] font-black mb-3 uppercase tracking-widest opacity-60">Ichimoku</div>
            <div className="space-y-2 font-bold text-[12px]">
              <div className="flex justify-between items-center"><span className="text-[#2f80ed]">Tenkan</span> <span className="text-white font-mono">{lastData.tenkan?.toFixed(2)}</span></div>
              <div className="flex justify-between items-center"><span className="text-[#f6465d]">Kijun</span> <span className="text-white font-mono">{lastData.kijun?.toFixed(2)}</span></div>
              <div className="flex justify-between items-center"><span className="text-[#0ecb81]">Span A</span> <span className="text-white font-mono">{lastData.spanA?.toFixed(2)}</span></div>
              <div className="flex justify-between items-center"><span className="text-[#f6465d] opacity-70">Span B</span> <span className="text-white font-mono">{lastData.spanB?.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="flex-1 relative">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={visibleData} margin={{ top: 20, right: 180, left: 10, bottom: 20 }}>
              <CartesianGrid vertical={true} horizontal={true} stroke="#1e2329" strokeDasharray="1 12" strokeOpacity={0.5} />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#848e9c', fontSize: 10, fontWeight: '900'}} minTickGap={60} />
              <YAxis yAxisId="p" orientation="right" domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{fill: '#474d57', fontSize: 11, fontFamily: 'monospace', fontWeight: 'bold'}} />
              <YAxis yAxisId="v" hide domain={[0, dMax => dMax * 6]} />
              
              {/* Ichimoku Filling */}
              {activeIndicators.cloud && (
                <Area yAxisId="p" type="monotone" dataKey="spanA" stroke="none" fill="#0ecb81" fillOpacity={0.06} isAnimationActive={false} />
              )}
              {activeIndicators.cloud && (
                <Area yAxisId="p" type="monotone" dataKey="spanB" stroke="none" fill="#f6465d" fillOpacity={0.03} isAnimationActive={false} />
              )}

              {/* Dotted Price Path Connecting Candles (Phần nét chỉ đứt nối) */}
              <Line 
                yAxisId="p" 
                type="monotone" 
                dataKey="close" 
                stroke="rgba(255,255,255,0.2)" 
                strokeDasharray="3 3" 
                strokeWidth={1} 
                dot={false} 
                isAnimationActive={false} 
              />

              {/* Indicator Lines */}
              {activeIndicators.cloud && (
                <>
                  <Line yAxisId="p" type="monotone" dataKey="tenkan" stroke="#2f80ed" dot={false} strokeWidth={1.5} isAnimationActive={false} />
                  <Line yAxisId="p" type="monotone" dataKey="kijun" stroke="#f6465d" dot={false} strokeWidth={1.5} isAnimationActive={false} />
                  
                  {/* Current Points for Indicators (Những dấu chấm chỉ vị trí hiện tại) */}
                  <ReferenceLine yAxisId="p" y={lastData.tenkan} label={<PriceBadge color="#2f80ed" value={lastData.tenkan} />} stroke="transparent" />
                  <ReferenceLine yAxisId="p" y={lastData.kijun} label={<PriceBadge color="#f6465d" value={lastData.kijun} />} stroke="transparent" />
                  
                  <Line 
                    yAxisId="p" 
                    type="monotone" 
                    dataKey="tenkan" 
                    stroke="transparent" 
                    dot={(props: any) => (props.index === visibleData.length - 1 ? <circle cx={props.cx} cy={props.cy} r={4} fill="#2f80ed" stroke="white" strokeWidth={1.5} /> : <></>)} 
                    isAnimationActive={false} 
                  />
                  <Line 
                    yAxisId="p" 
                    type="monotone" 
                    dataKey="kijun" 
                    stroke="transparent" 
                    dot={(props: any) => (props.index === visibleData.length - 1 ? <circle cx={props.cx} cy={props.cy} r={4} fill="#f6465d" stroke="white" strokeWidth={1.5} /> : <></>)} 
                    isAnimationActive={false} 
                  />
                </>
              )}
              
              {activeIndicators.sma && (
                <>
                  <Line yAxisId="p" type="monotone" dataKey="sma" stroke="#fcd535" dot={false} strokeWidth={1.2} isAnimationActive={false} />
                  <Line 
                    yAxisId="p" 
                    type="monotone" 
                    dataKey="sma" 
                    stroke="transparent" 
                    dot={(props: any) => (props.index === visibleData.length - 1 ? <circle cx={props.cx} cy={props.cy} r={4} fill="#fcd535" stroke="white" strokeWidth={1.5} /> : <></>)} 
                    isAnimationActive={false} 
                  />
                </>
              )}

              {/* Volume Bars */}
              <Bar yAxisId="v" dataKey="volume" isAnimationActive={false} barSize={Math.max(2, 28 * (50 / zoomLevel))}>
                {visibleData.map((e, i) => (
                  <Cell key={i} fill={e.close >= e.open ? '#0ecb81' : '#f6465d'} opacity={0.15} />
                ))}
              </Bar>

              {/* Candlesticks (Ticking in real-time) */}
              <Bar yAxisId="p" dataKey="candleRange" shape={<CandlestickShape />} isAnimationActive={false}>
                {visibleData.map((e, i) => (
                  <Cell key={i} fill={e.close >= e.open ? '#0ecb81' : '#f6465d'} />
                ))}
              </Bar>

              {/* Support & Resistance Specialized Labels on RIGHT AXIS */}
              {activeIndicators.sr && (
                <ReferenceLine 
                  yAxisId="p" y={initialToken.resistance} stroke="#f6465d" strokeDasharray="5 5" strokeWidth={1.2} strokeOpacity={0.8}
                  label={<PriceBadge color="#f6465d" value={initialToken.resistance} label="RESISTANCE" />}
                />
              )}
              {activeIndicators.sr && (
                <ReferenceLine 
                  yAxisId="p" y={initialToken.support} stroke="#0ecb81" strokeDasharray="5 5" strokeWidth={1.2} strokeOpacity={0.8}
                  label={<PriceBadge color="#0ecb81" value={initialToken.support} label="SUPPORT" />}
                />
              )}

              {/* Current Price Ticker ON RIGHT AXIS */}
              <ReferenceLine 
                yAxisId="p" y={currentPrice} stroke="#ffffff" strokeWidth={1} strokeDasharray="6 4" strokeOpacity={0.3}
                label={<PriceBadge color="#fcd535" value={currentPrice} />}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trade Action Bar */}
      <div className="bg-[#181a20] border-t border-[#2b3139] p-5 flex gap-6 shrink-0 shadow-2xl z-30">
        <button className="flex-1 py-4 bg-[#0ecb81] hover:bg-[#0bbd78] text-black font-black rounded uppercase text-sm tracking-[0.2em] transition-all transform active:scale-95 shadow-lg shadow-[#0ecb81]/15">Buy / Long</button>
        <button className="flex-1 py-4 bg-[#f6465d] hover:bg-[#e03a4f] text-white font-black rounded uppercase text-sm tracking-[0.2em] transition-all transform active:scale-95 shadow-lg shadow-[#f6465d]/15">Sell / Short</button>
      </div>
    </div>
  );
};

export default TokenDetail;
