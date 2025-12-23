
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Token } from '../types';

const INITIAL_TOKENS: Token[] = [
  {
    id: '1',
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 89106.50,
    change24h: 1.25,
    volume: '34.2B',
    marketCap: '1.2T',
    high24h: 91000.00,
    low24h: 88000.50,
    support: 87328.66,
    resistance: 89040.73,
    futuresPrice: 89552.03,
    trend: 'SIDEWAYS'
  },
  {
    id: '2',
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3029.75,
    change24h: -0.52,
    volume: '15.8B',
    marketCap: '410.5B',
    high24h: 3150.00,
    low24h: 2990.25,
    support: 2930.56,
    resistance: 3027.53,
    futuresPrice: 3044.90,
    trend: 'SIDEWAYS'
  }
];

// Định dạng giá chuyên nghiệp: $ 89,106.50
const formatCryptoPrice = (val: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val).replace('$', '$ ');
};

const TokenCard: React.FC<{ token: Token; prevPrice?: number }> = ({ token, prevPrice }) => {
  const isRising = prevPrice === undefined ? true : token.price >= prevPrice;

  return (
    <Link to={`/token/${token.symbol}`} className="block group">
      <div className="bg-[#181a20] border border-[#2b3139] rounded-2xl p-8 hover:border-[#fcd535] transition-all shadow-lg h-full relative overflow-hidden">
        {/* Hiệu ứng flash khi giá đổi */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity ${isRising ? 'bg-[#0ecb81]' : 'bg-[#f6465d]'}`}></div>
        
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-bold text-white tracking-tight">{token.symbol}</h2>
            <span className="text-[#848e9c] text-lg font-medium">{token.name}</span>
          </div>
          <div className="bg-[#2b3139] text-[#fcd535] text-[10px] font-black px-3 py-1 rounded tracking-widest uppercase border border-[#fcd535]/20">
            {token.trend}
          </div>
        </div>

        <div className={`text-5xl font-mono font-bold mb-10 tracking-tighter transition-colors duration-300 relative z-10 ${isRising ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
          {formatCryptoPrice(token.price)}
        </div>

        <div className="space-y-4 relative z-10">
          <div className="flex justify-between items-center">
            <span className="text-[#848e9c] text-lg font-normal">Support</span>
            <span className="text-white text-lg font-medium font-mono">{formatCryptoPrice(token.support)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#848e9c] text-lg font-normal">Resistance</span>
            <span className="text-white text-lg font-medium font-mono">{formatCryptoPrice(token.resistance)}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-[#848e9c] text-lg font-normal">Futures Price</span>
            <span className="text-[#fcd535] text-lg font-bold font-mono">{formatCryptoPrice(token.futuresPrice)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

const Dashboard: React.FC = () => {
  const [tokens, setTokens] = useState<Token[]>(INITIAL_TOKENS);
  const prevPricesRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setTokens(currentTokens => 
        currentTokens.map(token => {
          // Lưu giá cũ để so sánh màu sắc
          prevPricesRef.current[token.symbol] = token.price;

          // Giả lập biến động giá nhẹ (tick)
          const volatility = 0.0002;
          const change = (Math.random() - 0.5) * (token.price * volatility);
          const newPrice = token.price + change;

          // Cập nhật các chỉ số liên quan nhẹ nhàng
          return {
            ...token,
            price: newPrice,
            futuresPrice: newPrice * (1 + (Math.random() * 0.0005)), // Futures thường lệch nhẹ
            change24h: token.change24h + (Math.random() - 0.5) * 0.01
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Market Watch</h1>
          <p className="text-[#848e9c] text-lg">Real-time signal & analysis for top assets</p>
        </div>
        <div className="hidden md:block text-right">
          <div className="text-[10px] text-[#848e9c] uppercase font-black tracking-widest mb-1">Network Latency</div>
          <div className="flex items-center gap-2 text-[#0ecb81] font-bold text-sm">
            <span className="w-2 h-2 bg-[#0ecb81] rounded-full animate-pulse"></span>
            12ms - Stable
          </div>
        </div>
      </header>

      {/* Hero Cards for BTC & ETH - Now Real-time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {tokens.map(token => (
          <TokenCard 
            key={token.id} 
            token={token} 
            prevPrice={prevPricesRef.current[token.symbol]} 
          />
        ))}
      </div>

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1e2329] p-6 rounded-xl border border-[#2b3139] hover:border-[#474d57] transition-colors">
          <div className="text-xs text-[#848e9c] mb-2 uppercase font-black tracking-wider">24h Global Vol</div>
          <div className="text-2xl font-bold text-white font-mono">$50.12B</div>
        </div>
        <div className="bg-[#1e2329] p-6 rounded-xl border border-[#2b3139] hover:border-[#474d57] transition-colors">
          <div className="text-xs text-[#848e9c] mb-2 uppercase font-black tracking-wider">Fear & Greed Index</div>
          <div className="text-2xl font-bold text-[#fcd535] font-mono">Greed (72)</div>
        </div>
        <div className="bg-[#1e2329] p-6 rounded-xl border border-[#2b3139] hover:border-[#474d57] transition-colors">
          <div className="text-xs text-[#848e9c] mb-2 uppercase font-black tracking-wider">BTC Dominance</div>
          <div className="text-2xl font-bold text-white font-mono">54.21%</div>
        </div>
      </div>

      {/* Market List */}
      <div className="bg-[#181a20] rounded-2xl border border-[#2b3139] overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-[#2b3139] flex justify-between items-center bg-[#1e2329]/30">
          <h2 className="font-bold text-xl text-white">Spot Markets</h2>
          <div className="flex gap-4">
            <button className="text-sm font-black text-[#fcd535] border-b-2 border-[#fcd535] pb-1 uppercase tracking-tighter">All Assets</button>
            <button className="text-sm font-bold text-[#848e9c] hover:text-white transition-colors uppercase tracking-tighter">New Listings</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#848e9c] text-[11px] uppercase border-b border-[#2b3139] tracking-widest">
                <th className="px-8 py-5 font-black">Asset</th>
                <th className="px-8 py-5 font-black">Price</th>
                <th className="px-8 py-5 font-black text-right">24h Change</th>
                <th className="px-8 py-5 font-black text-right">Market Cap</th>
                <th className="px-8 py-5 font-black text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2b3139]">
              {tokens.map((token) => {
                const isPriceUp = token.price >= (prevPricesRef.current[token.symbol] || token.price);
                return (
                  <tr key={token.id} className="hover:bg-[#1e2329]/50 transition-all group cursor-pointer">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-black ${token.symbol === 'BTC' ? 'bg-[#fcd535]' : 'bg-[#627eea] text-white'}`}>
                          {token.symbol[0]}
                        </div>
                        <div>
                          <div className="font-bold text-lg text-white">{token.symbol}</div>
                          <div className="text-xs text-[#848e9c] font-medium uppercase tracking-tighter">{token.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className={`px-8 py-6 font-mono font-bold text-lg transition-colors duration-200 ${isPriceUp ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                      {formatCryptoPrice(token.price)}
                    </td>
                    <td className={`px-8 py-6 text-right font-mono font-bold text-lg ${token.change24h >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                      {token.change24h > 0 ? '+' : ''}{token.change24h.toFixed(2)}%
                    </td>
                    <td className="px-8 py-6 text-right text-[#eaecef] font-mono">
                      ${token.marketCap}
                    </td>
                    <td className="px-8 py-6 text-center">
                      <Link
                        to={`/token/${token.symbol}`}
                        className="inline-block px-6 py-2 bg-[#2b3139] hover:bg-[#fcd535] hover:text-black text-xs font-black rounded transition-all uppercase tracking-tighter"
                      >
                        Trade
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
