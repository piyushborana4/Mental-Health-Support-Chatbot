
import React, { useState } from 'react';
import { BodyZone } from '../types';
import { getBodyZones } from '../services/db';
import { User, Activity, ArrowRight } from 'lucide-react';

const BodyScan: React.FC = () => {
    const zones = getBodyZones();
    const [selectedZone, setSelectedZone] = useState<BodyZone | null>(null);

    const handleZoneClick = (zoneId: string) => {
        const zone = zones.find(z => z.id === zoneId);
        if (zone) setSelectedZone(zone);
    };

    return (
        <div className="w-full max-w-5xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
            <h2 className="text-3xl font-light text-white mb-8 text-center">Somatic Body Scan</h2>
            <p className="text-center text-slate-400 mb-12 max-w-2xl mx-auto">
                Tension often accumulates physically before we feel it emotionally. 
                Interact with the model below to identify areas of tightness and learn release techniques.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                
                {/* 3D-Style Body Visualization */}
                <div className="relative h-[500px] flex items-center justify-center">
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-cyan-500/5 blur-[100px] rounded-full"></div>
                    
                    {/* Simplified Abstract Body Representation */}
                    <div className="relative w-64 h-[450px] animate-float">
                        {/* Head */}
                        <button 
                            onClick={() => handleZoneClick('head')}
                            className={`absolute top-0 left-1/2 -translate-x-1/2 w-20 h-24 rounded-[40%] cursor-pointer transition-all duration-300 ${selectedZone?.id === 'head' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>
                        
                        {/* Neck/Jaw Area */}
                        <button 
                             onClick={() => handleZoneClick('jaw')}
                             className={`absolute top-20 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full cursor-pointer transition-all duration-300 z-10 ${selectedZone?.id === 'jaw' ? 'bg-purple-400 shadow-[0_0_30px_rgba(168,85,247,0.5)]' : 'bg-transparent'}`}
                        ></button>

                        {/* Shoulders */}
                        <button 
                            onClick={() => handleZoneClick('shoulders')}
                            className={`absolute top-24 left-1/2 -translate-x-1/2 w-48 h-12 rounded-full cursor-pointer transition-all duration-300 ${selectedZone?.id === 'shoulders' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>

                        {/* Chest */}
                        <button 
                            onClick={() => handleZoneClick('chest')}
                            className={`absolute top-40 left-1/2 -translate-x-1/2 w-32 h-32 rounded-[30%] cursor-pointer transition-all duration-300 ${selectedZone?.id === 'chest' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>

                        {/* Stomach */}
                        <button 
                            onClick={() => handleZoneClick('stomach')}
                            className={`absolute top-72 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full cursor-pointer transition-all duration-300 ${selectedZone?.id === 'stomach' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>
                        
                        {/* Hands */}
                        <button 
                             onClick={() => handleZoneClick('hands')}
                             className={`absolute top-64 -left-4 w-16 h-16 rounded-full cursor-pointer transition-all duration-300 ${selectedZone?.id === 'hands' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>
                        <button 
                             onClick={() => handleZoneClick('hands')}
                             className={`absolute top-64 -right-4 w-16 h-16 rounded-full cursor-pointer transition-all duration-300 ${selectedZone?.id === 'hands' ? 'bg-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                        ></button>

                    </div>
                    
                    {/* Connecting Lines */}
                    {selectedZone && (
                        <div className="absolute inset-0 pointer-events-none">
                             {/* Decorative connection lines would go here */}
                        </div>
                    )}
                </div>

                {/* Info Panel */}
                <div>
                    {selectedZone ? (
                        <div className="glass-panel p-8 rounded-[40px] border border-cyan-500/30 animate-pop-in">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-cyan-500/20 rounded-full text-cyan-300">
                                    <Activity size={24} />
                                </div>
                                <h3 className="text-2xl font-bold text-white">{selectedZone.name}</h3>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-white/5 rounded-2xl p-4">
                                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-1">Common Symptom</div>
                                    <div className="text-slate-200">{selectedZone.symptom}</div>
                                </div>

                                <div>
                                    <div className="text-xs text-cyan-400 uppercase tracking-widest mb-2 font-bold">Release Technique: {selectedZone.technique}</div>
                                    <p className="text-lg text-white leading-relaxed font-light">
                                        {selectedZone.instruction}
                                    </p>
                                </div>

                                <button 
                                    onClick={() => setSelectedZone(null)}
                                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mt-4"
                                >
                                    Select another area <ArrowRight size={14} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="glass-panel p-12 rounded-[40px] border border-white/5 text-center flex flex-col items-center justify-center min-h-[400px]">
                            <User size={48} className="text-slate-600 mb-4" />
                            <h3 className="text-xl font-medium text-white mb-2">Select a Body Zone</h3>
                            <p className="text-slate-400 max-w-xs">
                                Click on the highlighted areas of the figure to discover specific somatic release techniques.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BodyScan;
