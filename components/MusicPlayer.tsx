
import React, { useState, useEffect, useRef } from 'react';
import { MusicTrack, MusicCategory } from '../types';
import { getMusicTracks } from '../services/db';
import { Play, Pause, SkipForward, SkipBack, Volume2, Heart, Loader2, AlertCircle, RefreshCw, Shuffle } from 'lucide-react';

const MusicPlayer: React.FC = () => {
    const [currentCategory, setCurrentCategory] = useState<MusicCategory>('Focus');
    const [tracks, setTracks] = useState<MusicTrack[]>([]);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.7);
    const [isLoading, setIsLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [hasError, setHasError] = useState(false);
    const [isShuffling, setIsShuffling] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Fetch tracks when category changes
    useEffect(() => {
        const loadTracks = async () => {
            setIsLoading(true);
            setHasError(false);
            setIsPlaying(false);
            
            const fetchedTracks = await getMusicTracks(currentCategory);
            setTracks(fetchedTracks);
            setCurrentTrackIndex(0);
            setCurrentTime(0);
            // Don't auto-set isLoading false here, let onLoadStart handle it or image loading
        };
        loadTracks();
    }, [currentCategory]);

    // Handle Volume
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    // Handle Play/Pause side effects securely
    useEffect(() => {
        if (!audioRef.current || !tracks[currentTrackIndex]) return;

        const playAudio = async () => {
            try {
                if (isPlaying && !hasError) {
                    // Only attempt to play if we have data or if the browser is buffering
                    // If readyState is 0 (HAVE_NOTHING), calling play() might trigger loading
                    // but if we are already loading, we let onCanPlay handle the start.
                    
                    const readyState = audioRef.current.readyState;
                    if (readyState >= 2) { // HAVE_CURRENT_DATA or higher
                        const playPromise = audioRef.current.play();
                        if (playPromise !== undefined) {
                            playPromise.catch(error => {
                                if (error.name !== 'AbortError') {
                                    console.warn("Playback prevented:", error);
                                }
                            });
                        }
                    } else {
                        // If not ready, we rely on onCanPlay to trigger the start
                        setIsLoading(true);
                    }
                } else if (!isPlaying) {
                    audioRef.current.pause();
                }
            } catch (error: any) {
                console.warn("Playback logic error:", error);
            }
        };

        playAudio();
    }, [isPlaying, hasError, tracks, currentTrackIndex]); 

    const handleNext = () => {
        setHasError(false);
        setIsLoading(true); // Indicate loading immediately
        if (isShuffling) {
            const nextIndex = Math.floor(Math.random() * tracks.length);
            setCurrentTrackIndex(nextIndex);
        } else {
            setCurrentTrackIndex(prev => (prev + 1) % tracks.length);
        }
        setIsPlaying(true);
    };

    const handlePrev = () => {
        setHasError(false);
        setIsLoading(true);
        setCurrentTrackIndex(prev => (prev - 1 + tracks.length) % tracks.length);
        setIsPlaying(true);
    };

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
        }
    };

    const handleLoadStart = () => {
        setIsLoading(true);
        setHasError(false);
    };

    const handleCanPlay = () => {
        setIsLoading(false);
        setHasError(false);
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
            // If we are supposed to be playing, start now
            if (isPlaying) {
                const playPromise = audioRef.current.play();
                if(playPromise !== undefined) {
                    playPromise.catch((e) => { 
                        // Ignore race condition errors
                        if (e.name !== 'AbortError') console.warn(e);
                    });
                }
            }
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const handleError = (e: any) => {
        console.warn("Audio resource failed to load.");
        if (tracks[currentTrackIndex]?.url) {
             setHasError(true);
             setIsPlaying(false);
             setIsLoading(false);
        }
    };

    const handleManualRetry = () => {
        setHasError(false);
        setIsLoading(true);
        if(audioRef.current) {
            audioRef.current.load();
            setIsPlaying(true);
        }
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const currentTrack = tracks[currentTrackIndex];

    return (
        <div className="w-full max-w-4xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
            <h2 className="text-3xl font-light text-white mb-8 text-center">Sonic Sanctuary</h2>

            {/* Category Selector */}
            <div className="flex justify-center gap-3 mb-10 overflow-x-auto pb-4 scrollbar-thin">
                {(['Focus', 'Sleep', 'Relax', 'Nature'] as MusicCategory[]).map(cat => (
                    <button
                        key={cat}
                        onClick={() => setCurrentCategory(cat)}
                        className={`px-6 py-2 rounded-full font-medium transition-all duration-300 whitespace-nowrap ${
                            currentCategory === cat 
                            ? 'bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]' 
                            : 'bg-white/5 hover:bg-white/10 text-slate-400'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Main Player Card */}
            {currentTrack ? (
                <div className="glass-panel p-8 rounded-[40px] border border-white/10 relative overflow-hidden flex flex-col md:flex-row gap-8 items-center">
                    
                    {/* Background Blur */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${currentTrack.coverGradient} opacity-20 blur-3xl transition-colors duration-1000`}></div>

                    {/* 3D Visualizer Disc */}
                    <div className="relative w-64 h-64 flex-shrink-0 group">
                        {/* Spinning Disc */}
                        <div className={`
                            absolute inset-0 rounded-full border-4 border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center shadow-2xl transition-all duration-1000
                            ${isPlaying && !isLoading ? 'animate-spin-slow scale-105' : 'scale-100'}
                        `}>
                             <div className={`w-3/4 h-3/4 rounded-full bg-gradient-to-tr ${currentTrack.coverGradient} opacity-80`}></div>
                             <div className="absolute w-8 h-8 bg-slate-900 rounded-full border-2 border-white/20"></div>
                             
                             {/* Visualizer bars (Fake but aesthetic) */}
                             {isPlaying && !isLoading && (
                                <div className="absolute inset-0 rounded-full animate-pulse-slow border-2 border-cyan-500/30"></div>
                             )}
                        </div>

                        {/* Loading Overlay */}
                        {isLoading && (
                            <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center backdrop-blur-sm z-10 transition-opacity duration-300">
                                <Loader2 size={40} className="text-white animate-spin" />
                            </div>
                        )}

                        {/* Error Overlay */}
                         {hasError && (
                            <div className="absolute inset-0 rounded-full bg-red-900/80 flex items-center justify-center backdrop-blur-sm z-20 flex-col p-4 text-center">
                                <AlertCircle size={32} className="text-white mb-2" />
                                <span className="text-xs text-white/80">Playback Error</span>
                                <button 
                                    onClick={handleManualRetry}
                                    className="mt-2 px-3 py-1 bg-white/20 rounded-full text-xs font-bold hover:bg-white/30 flex items-center gap-1"
                                >
                                    <RefreshCw size={12} /> Retry
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Controls & Info */}
                    <div className="flex-1 w-full text-center md:text-left z-10">
                        <div className="flex justify-between items-start mb-2">
                             <div className="overflow-hidden">
                                <h3 className="text-2xl md:text-3xl font-bold text-white mb-1 truncate leading-tight">{currentTrack.title}</h3>
                                <p className="text-cyan-300 text-lg">{currentTrack.artist}</p>
                             </div>
                             <button className="text-slate-400 hover:text-pink-500 transition-colors">
                                 <Heart size={24} />
                             </button>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="mt-8 mb-4">
                            <input 
                                type="range" 
                                min="0" 
                                max={duration || 100} 
                                value={currentTime}
                                onChange={handleSeek}
                                disabled={hasError || isLoading}
                                className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 disabled:opacity-50"
                            />
                            <div className="flex justify-between text-xs text-slate-400 mt-2 font-mono">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-center md:justify-start gap-6 mt-6">
                            <button 
                                onClick={() => setIsShuffling(!isShuffling)} 
                                className={`text-slate-300 transition-colors hover:text-white ${isShuffling ? 'text-cyan-400' : ''}`}
                                title="Shuffle"
                            >
                                <Shuffle size={20} />
                            </button>
                            
                            <div className="flex items-center gap-6">
                                <button onClick={handlePrev} className="text-slate-300 hover:text-white transition-transform hover:scale-110 active:scale-95"><SkipBack size={32} /></button>
                                <button 
                                    onClick={() => setIsPlaying(!isPlaying)}
                                    disabled={hasError}
                                    className="w-16 h-16 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-110 transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed relative"
                                >
                                    {isLoading && isPlaying ? (
                                         <Loader2 size={28} className="animate-spin text-slate-900" />
                                    ) : (
                                        isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />
                                    )}
                                </button>
                                <button onClick={handleNext} className="text-slate-300 hover:text-white transition-transform hover:scale-110 active:scale-95"><SkipForward size={32} /></button>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-8 justify-center md:justify-start">
                            <Volume2 size={18} className="text-slate-400" />
                            <input 
                                type="range" 
                                min="0" max="1" step="0.05" 
                                value={volume}
                                onChange={(e) => setVolume(parseFloat(e.target.value))}
                                className="w-32 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-slate-300"
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center text-slate-400 py-12 glass-panel rounded-3xl">
                    No tracks found for this category.
                </div>
            )}
            
            {/* AUDIO ELEMENT */}
            {/* Key is crucial here to force re-render on track change to prevent race conditions */}
            <audio 
                key={currentTrack?.id || 'no-track'} 
                ref={audioRef}
                src={currentTrack?.url}
                onEnded={handleNext}
                onTimeUpdate={handleTimeUpdate}
                onLoadStart={handleLoadStart}
                onCanPlay={handleCanPlay}
                onError={handleError}
                preload="auto"
                // No crossOrigin attribute to ensure we can play opaque responses
            />

            {/* Playlist Queue */}
            <div className="mt-8 space-y-3">
                <h4 className="text-slate-400 font-medium uppercase tracking-widest text-xs mb-4 ml-2">Up Next in {currentCategory}</h4>
                {tracks.map((track, idx) => (
                    <div 
                        key={track.id} 
                        onClick={() => { 
                            if (currentTrackIndex !== idx) {
                                setIsLoading(true);
                                setCurrentTrackIndex(idx); 
                                setIsPlaying(true); 
                            }
                        }}
                        className={`
                            flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all duration-300 group
                            ${currentTrackIndex === idx ? 'bg-white/10 border border-cyan-500/30' : 'bg-transparent hover:bg-white/5 border border-transparent'}
                        `}
                    >
                        <div className="flex items-center gap-4">
                            {currentTrackIndex === idx && isPlaying ? (
                                <div className="flex gap-0.5 items-end h-4 w-4 justify-center">
                                     <div className="w-1 bg-cyan-400 animate-[pulse_0.6s_ease-in-out_infinite] h-2"></div>
                                     <div className="w-1 bg-cyan-400 animate-[pulse_0.8s_ease-in-out_infinite] h-4"></div>
                                     <div className="w-1 bg-cyan-400 animate-[pulse_0.5s_ease-in-out_infinite] h-3"></div>
                                </div>
                            ) : (
                                <span className="text-xs text-slate-500 w-4 font-mono text-center">{idx + 1}</span>
                            )}
                            
                            <div>
                                <div className={`font-medium ${currentTrackIndex === idx ? 'text-cyan-200' : 'text-slate-300 group-hover:text-white'}`}>{track.title}</div>
                                <div className="text-xs text-slate-500">{track.artist}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MusicPlayer;
