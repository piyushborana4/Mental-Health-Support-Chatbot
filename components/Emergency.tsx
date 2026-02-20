import React, { useState } from 'react';
import { Phone, ShieldAlert, X, HeartPulse } from 'lucide-react';
import { EmergencyContact } from '../types';

interface EmergencyProps {
  onClose: () => void;
}

const Emergency: React.FC<EmergencyProps> = ({ onClose }) => {
  const [panicActive, setPanicActive] = useState(false);

  const helplines = [
    { name: "AASRA (24/7)", number: "91-9820466726" },
    { name: "iCall (Tata Institute)", number: "022-2552-1111" },
    { name: "Vandrevala Foundation", number: "1860-266-2345" },
    { name: "Fortis Stress Helpline", number: "+91-8376804102" },
  ];

  const handlePanic = () => {
    setPanicActive(true);
    // In a real app, this might trigger native haptics
  };

  if (panicActive) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="absolute inset-0 bg-blue-900/20 animate-pulse-slow"></div>
        
        <h1 className="text-4xl font-light text-white mb-8 relative z-10">Breathe with me.</h1>
        
        {/* Visual Grounding Aid */}
        <div className="relative w-64 h-64 mb-12">
           <div className="absolute inset-0 bg-cyan-400/20 rounded-full animate-ping"></div>
           <div className="absolute inset-4 bg-cyan-500/30 rounded-full animate-pulse"></div>
           <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-2xl text-white font-medium">Inhale...</span>
           </div>
        </div>

        <div className="relative z-10 space-y-4 w-full max-w-md">
          <p className="text-slate-300 mb-8">You are safe. This feeling will pass.</p>
          
          <div className="grid grid-cols-2 gap-4">
             <button onClick={() => window.open('tel:9152987821')} className="bg-red-500 hover:bg-red-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-red-500/30 flex items-center justify-center gap-2">
                <Phone size={20} /> Call AASRA
             </button>
             <button onClick={() => setPanicActive(false)} className="bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-xl font-medium">
                I'm calmer now
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-red-500/30 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={24} />
        </button>

        <div className="flex items-center gap-3 mb-8 text-red-400">
           <ShieldAlert size={32} />
           <h2 className="text-2xl font-bold">Emergency Support</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Panic Button Section */}
          <div className="bg-red-900/10 border border-red-500/20 rounded-2xl p-6 flex flex-col items-center text-center">
            <h3 className="text-lg font-medium text-white mb-2">Feeling Overwhelmed?</h3>
            <p className="text-slate-400 text-sm mb-6">Activate Panic Mode for immediate grounding visuals and quick access to help.</p>
            <button 
                onClick={handlePanic}
                className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-500/30 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
                <HeartPulse size={20} /> PANIC MODE
            </button>
          </div>

          {/* Helplines List */}
          <div className="space-y-3">
             <h3 className="text-white font-medium mb-2">Verified Helplines</h3>
             {helplines.map((line, idx) => (
               <a 
                 key={idx} 
                 href={`tel:${line.number}`}
                 className="flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-colors group"
               >
                 <div>
                    <div className="text-white text-sm font-medium">{line.name}</div>
                    <div className="text-xs text-slate-400">{line.number}</div>
                 </div>
                 <Phone size={16} className="text-slate-500 group-hover:text-green-400 transition-colors" />
               </a>
             ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10">
           <p className="text-xs text-slate-500 text-center">
             You are not alone. These services are free, confidential, and available to help you.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Emergency;