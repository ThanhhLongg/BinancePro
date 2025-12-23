
import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout: React.FC = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0b0e11]">
      {/* Navbar */}
      <nav className="h-16 bg-[#181a20] border-b border-[#2b3139] flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#fcd535] rounded flex items-center justify-center font-bold text-black">B</div>
            <span className="text-xl font-bold tracking-tight text-[#fcd535]">BinancePro</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className={`text-sm font-medium ${isActive('/') ? 'text-[#fcd535]' : 'hover:text-[#fcd535]'}`}>Markets</Link>
            <span className="text-sm font-medium text-[#848e9c] cursor-not-allowed">Trade</span>
            <span className="text-sm font-medium text-[#848e9c] cursor-not-allowed">Futures</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-[#eaecef]">
            Hi, <span className="font-semibold text-[#fcd535]">{user?.username}</span>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-1.5 bg-[#2b3139] hover:bg-[#3b4149] text-sm font-medium rounded transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-[#181a20] border-r border-[#2b3139] hidden lg:flex flex-col p-4 gap-2">
          <div className="text-xs font-bold text-[#848e9c] uppercase tracking-wider mb-2 px-2">Favorites</div>
          <Link
            to="/token/BTC"
            className={`flex items-center justify-between p-3 rounded hover:bg-[#2b3139] transition-all ${isActive('/token/BTC') ? 'bg-[#2b3139] border-l-2 border-[#fcd535]' : ''}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">BTC/USDT</span>
            </div>
            <span className="text-xs text-[#0ecb81]">+1.24%</span>
          </Link>
          <Link
            to="/token/ETH"
            className={`flex items-center justify-between p-3 rounded hover:bg-[#2b3139] transition-all ${isActive('/token/ETH') ? 'bg-[#2b3139] border-l-2 border-[#fcd535]' : ''}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">ETH/USDT</span>
            </div>
            <span className="text-xs text-[#f6465d]">-0.52%</span>
          </Link>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-[#0b0e11] custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
