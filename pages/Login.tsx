
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Auth: React.FC = () => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isLoginMode) {
        const result = await login(username, password);
        if (result.success) {
          navigate('/');
        } else {
          setError(result.message);
        }
      } else {
        const result = await register(username, email, password);
        if (result.success) {
          setSuccess(result.message);
          setIsLoginMode(true);
          // Reset form
          setEmail('');
          setPassword('');
        } else {
          setError(result.message);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0e11] p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#fcd535] opacity-[0.03] blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#2f80ed] opacity-[0.03] blur-[120px] rounded-full"></div>

      <div className="w-full max-w-md z-10">
        <div className="bg-[#181a20] border border-[#2b3139] rounded-2xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-[#fcd535] rounded-xl flex items-center justify-center font-black text-3xl text-black mb-4 shadow-lg shadow-[#fcd535]/20 transform hover:scale-105 transition-transform">
              B
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              {isLoginMode ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-[#848e9c] text-sm mt-2 font-medium">
              {isLoginMode ? 'Log in to your BinancePro dashboard' : 'Join the elite crypto trading community'}
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="flex bg-[#0b0e11] p-1 rounded-xl mb-8 border border-[#2b3139]">
            <button
              onClick={() => { setIsLoginMode(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${isLoginMode ? 'bg-[#2b3139] text-[#fcd535] shadow-lg' : 'text-[#848e9c] hover:text-white'}`}
            >
              Log In
            </button>
            <button
              onClick={() => { setIsLoginMode(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${!isLoginMode ? 'bg-[#2b3139] text-[#fcd535] shadow-lg' : 'text-[#848e9c] hover:text-white'}`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-[#f6465d]/10 border border-[#f6465d]/20 rounded-xl flex items-center gap-3 animate-shake">
              <svg className="w-5 h-5 text-[#f6465d]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"></path></svg>
              <span className="text-sm font-bold text-[#f6465d]">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-[#0ecb81]/10 border border-[#0ecb81]/20 rounded-xl flex items-center gap-3 animate-fade-in">
              <svg className="w-5 h-5 text-[#0ecb81]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
              <span className="text-sm font-bold text-[#0ecb81]">{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-black text-[#848e9c] mb-2 uppercase tracking-widest">Username</label>
              <div className="relative group">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0b0e11] border border-[#2b3139] group-hover:border-[#474d57] focus:border-[#fcd535] rounded-xl px-4 py-3.5 outline-none transition-all text-white font-medium"
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>

            {!isLoginMode && (
              <div className="animate-fade-in">
                <label className="block text-xs font-black text-[#848e9c] mb-2 uppercase tracking-widest">Email Address</label>
                <div className="relative group">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#2b3139] group-hover:border-[#474d57] focus:border-[#fcd535] rounded-xl px-4 py-3.5 outline-none transition-all text-white font-medium"
                    placeholder="name@example.com"
                    required={!isLoginMode}
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between mb-2">
                <label className="block text-xs font-black text-[#848e9c] uppercase tracking-widest">Password</label>
                {isLoginMode && <button type="button" className="text-xs font-bold text-[#fcd535] hover:underline">Forgot?</button>}
              </div>
              <div className="relative group">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0b0e11] border border-[#2b3139] group-hover:border-[#474d57] focus:border-[#fcd535] rounded-xl px-4 py-3.5 outline-none transition-all text-white font-medium"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 rounded-xl font-black transition-all flex items-center justify-center gap-2 transform active:scale-95 shadow-lg ${isLoading ? 'bg-[#2b3139] text-[#848e9c] cursor-not-allowed' : 'bg-[#fcd535] hover:bg-[#e2c02d] text-black shadow-[#fcd535]/10'}`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-[#848e9c] border-t-transparent rounded-full animate-spin"></div>
              ) : (
                isLoginMode ? 'LOG IN' : 'CREATE ACCOUNT'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#2b3139] text-center">
            <p className="text-xs text-[#848e9c] leading-relaxed">
              By continuing, you agree to BinancePro's 
              <span className="text-white hover:text-[#fcd535] cursor-pointer mx-1 transition-colors">Terms of Service</span> 
              and 
              <span className="text-white hover:text-[#fcd535] cursor-pointer mx-1 transition-colors">Privacy Policy</span>.
            </p>
          </div>
        </div>
        
        <p className="text-center mt-6 text-[#848e9c] text-sm">
          {isLoginMode ? "Don't have an account?" : "Already have an account?"}
          <button 
            onClick={() => setIsLoginMode(!isLoginMode)} 
            className="ml-2 font-black text-[#fcd535] hover:underline uppercase tracking-tighter"
          >
            {isLoginMode ? 'Sign Up Now' : 'Log In Instead'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;
