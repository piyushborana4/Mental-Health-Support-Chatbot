import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Chrome, ShieldCheck } from 'lucide-react';
import Background from './Background';
import { isMockMode } from '../lib/firebase';

const Login: React.FC = () => {
  const { signInWithGoogle, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden text-white font-sans">
      <Background mood={null} />
      
      <div className="relative z-10 w-full max-w-md p-8 perspective-1000">
        <div className="glass-panel rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 text-center animate-pop-in">
          
          <div className="w-20 h-20 mx-auto bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-full blur-[20px] absolute top-10 left-1/2 -translate-x-1/2 opacity-50"></div>
          
          <h1 className="text-5xl font-bold mb-2 relative z-10 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">MindWell</h1>
          <p className="text-slate-400 mb-10 relative z-10">Your futuristic sanctuary for mental clarity.</p>

          <button
            onClick={signInWithGoogle}
            className="w-full relative group bg-white text-slate-900 font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            {isMockMode ? <ShieldCheck size={20} className="text-green-600" /> : <Chrome size={20} />}
            <span>{isMockMode ? "Enter Demo Mode" : "Sign in with Google"}</span>
            <div className="absolute inset-0 rounded-xl bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>

          <p className="mt-6 text-xs text-slate-500">
            {isMockMode 
              ? "Running in offline demo mode. Data saves to this browser."
              : "By continuing, you agree to our terms. Your data is encrypted and private."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;