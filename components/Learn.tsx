
import React, { useEffect, useState } from 'react';
import { Course, Lesson } from '../types';
import { PlayCircle, Clock, BookOpen, ChevronLeft, CheckCircle, ArrowRight } from 'lucide-react';
import { getCourses } from '../services/db';

const Learn: React.FC = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [activeCourse, setActiveCourse] = useState<Course | null>(null);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);

    useEffect(() => {
        const fetchCourses = async () => {
            const data = await getCourses();
            setCourses(data);
        };
        fetchCourses();
    }, []);

    const handleStartCourse = (course: Course) => {
        setActiveCourse(course);
        if (course.lessons && course.lessons.length > 0) {
            setActiveLesson(course.lessons[0]);
        }
    };

    const handleBack = () => {
        setActiveCourse(null);
        setActiveLesson(null);
    };

    const markLessonComplete = (lessonId: string) => {
        if (!completedLessons.includes(lessonId)) {
            setCompletedLessons(prev => [...prev, lessonId]);
        }
    };

    const navigateLesson = (direction: 'next' | 'prev') => {
        if (!activeCourse || !activeLesson) return;
        const currentIndex = activeCourse.lessons?.findIndex(l => l.id === activeLesson.id) ?? -1;
        
        if (direction === 'next' && activeCourse.lessons && currentIndex < activeCourse.lessons.length - 1) {
            setActiveLesson(activeCourse.lessons[currentIndex + 1]);
        } else if (direction === 'prev' && currentIndex > 0 && activeCourse.lessons) {
            setActiveLesson(activeCourse.lessons[currentIndex - 1]);
        }
    };

    // --- Active Course View ---
    if (activeCourse) {
        const currentIndex = activeCourse.lessons?.findIndex(l => l.id === activeLesson?.id) ?? 0;
        const totalLessons = activeCourse.lessons?.length ?? 0;
        const progress = Math.round((completedLessons.filter(id => activeCourse.lessons?.some(l => l.id === id)).length / totalLessons) * 100);

        return (
            <div className="w-full max-w-6xl mx-auto animate-fade-in pb-12">
                <button 
                    onClick={handleBack}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors group"
                >
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Library
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Sidebar: Lesson List */}
                    <div className="lg:col-span-4 space-y-4">
                        <div className={`p-8 rounded-3xl bg-gradient-to-br ${activeCourse.imageColor} relative overflow-hidden`}>
                            <div className="relative z-10">
                                <span className="text-[10px] font-bold uppercase tracking-widest bg-black/20 px-2 py-1 rounded text-white/80 mb-3 inline-block">
                                    {activeCourse.category}
                                </span>
                                <h2 className="text-2xl font-bold text-white mb-2 leading-tight">{activeCourse.title}</h2>
                                <p className="text-white/80 text-sm mb-4">{activeCourse.description}</p>
                                
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs text-white/70 font-medium">
                                        <span>Course Progress</span>
                                        <span>{progress}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-black/20 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-white transition-all duration-500" 
                                            style={{ width: `${progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
                            <h3 className="p-5 bg-white/5 font-medium text-white border-b border-white/5 flex items-center gap-2">
                                <BookOpen size={18} className="text-cyan-400" /> Syllabus
                            </h3>
                            <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                                {activeCourse.lessons?.map((lesson, idx) => (
                                    <button
                                        key={lesson.id}
                                        onClick={() => setActiveLesson(lesson)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all duration-200 ${
                                            activeLesson?.id === lesson.id 
                                            ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-100' 
                                            : 'hover:bg-white/5 text-slate-400 border border-transparent'
                                        }`}
                                    >
                                        <div className={`
                                            w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border flex-shrink-0 transition-colors
                                            ${completedLessons.includes(lesson.id) 
                                                ? 'bg-green-500/20 border-green-500 text-green-400' 
                                                : activeLesson?.id === lesson.id 
                                                    ? 'border-cyan-500 text-cyan-400' 
                                                    : 'border-slate-600 text-slate-600'}
                                        `}>
                                            {completedLessons.includes(lesson.id) ? <CheckCircle size={14} /> : idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-sm font-semibold">{lesson.title}</div>
                                            <div className="text-[10px] opacity-70 flex items-center gap-1 mt-0.5">
                                                <Clock size={10} /> {lesson.duration}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Content: Lesson Player */}
                    <div className="lg:col-span-8">
                        {activeLesson ? (
                            <div className="glass-panel p-8 md:p-12 rounded-[40px] border border-white/10 min-h-[600px] flex flex-col animate-slide-up relative">
                                {/* Header */}
                                <div className="mb-8 pb-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-start gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Lesson {currentIndex + 1} of {totalLessons}</span>
                                        </div>
                                        <h1 className="text-3xl md:text-4xl font-light text-white leading-tight">{activeLesson.title}</h1>
                                    </div>
                                    {completedLessons.includes(activeLesson.id) && (
                                        <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(74,222,128,0.1)]">
                                            <CheckCircle size={14} /> COMPLETED
                                        </div>
                                    )}
                                </div>
                                
                                {/* Content Body */}
                                <div className="prose prose-invert prose-lg max-w-none text-slate-300 flex-1 leading-relaxed whitespace-pre-wrap">
                                    {activeLesson.content.split('\n\n').map((paragraph, idx) => (
                                        <p key={idx} className="mb-6">{paragraph}</p>
                                    ))}
                                </div>

                                {/* Navigation Footer */}
                                <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6">
                                    <button 
                                        onClick={() => navigateLesson('prev')}
                                        disabled={currentIndex === 0}
                                        className="text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500 transition-colors flex items-center gap-2 text-sm font-medium"
                                    >
                                        <ChevronLeft size={16} /> Previous
                                    </button>

                                    <div className="flex gap-4">
                                        <button 
                                            onClick={() => markLessonComplete(activeLesson.id)}
                                            className={`
                                                px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 text-sm
                                                ${completedLessons.includes(activeLesson.id) 
                                                    ? 'bg-white/5 border border-white/10 text-slate-400' 
                                                    : 'bg-green-500 hover:bg-green-400 text-white shadow-lg shadow-green-900/20'
                                                }
                                            `}
                                        >
                                            {completedLessons.includes(activeLesson.id) ? 'Marked Complete' : 'Complete Lesson'}
                                        </button>
                                        
                                        {currentIndex < totalLessons - 1 && (
                                            <button 
                                                onClick={() => navigateLesson('next')}
                                                className="px-6 py-3 rounded-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold shadow-lg shadow-cyan-500/30 transition-all flex items-center gap-2 text-sm"
                                            >
                                                Next Lesson <ArrowRight size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500 glass-panel rounded-3xl">
                                Select a lesson to begin your session.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // --- Course List View ---
    return (
        <div className="w-full max-w-6xl mx-auto animate-fade-in pb-12">
            <div className="text-center mb-16 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/20 blur-[100px] rounded-full -z-10"></div>
                <h2 className="text-4xl font-light text-white mb-4">Learning Hub</h2>
                <p className="text-slate-400 max-w-xl mx-auto text-lg">Expand your mental toolkit with science-backed lessons on anxiety, sleep, and emotional regulation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
                {courses.map(course => (
                    <div 
                        key={course.id} 
                        onClick={() => handleStartCourse(course)}
                        className="glass-panel rounded-[32px] overflow-hidden group hover:-translate-y-2 transition-all duration-300 cursor-pointer border border-white/10 hover:border-cyan-500/30 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)]"
                    >
                        <div className={`h-48 bg-gradient-to-br ${course.imageColor} relative p-6 flex flex-col justify-end overflow-hidden`}>
                             {/* Abstract Shapes */}
                             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-700"></div>
                             
                             <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20 backdrop-blur-sm z-10">
                                <div className="px-6 py-2 bg-white text-slate-900 rounded-full font-bold text-sm transform scale-90 group-hover:scale-100 transition-transform flex items-center gap-2">
                                    <PlayCircle size={16} /> Start Learning
                                </div>
                             </div>

                             <div className="relative z-0">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-white/90 bg-black/20 px-2 py-1 rounded mb-2 inline-block backdrop-blur-md">
                                    {course.category}
                                </span>
                             </div>
                        </div>
                        
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors">{course.title}</h3>
                            <p className="text-sm text-slate-400 leading-relaxed mb-6 line-clamp-3">{course.description}</p>
                            
                            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                    <Clock size={14} className="text-cyan-500" /> {course.duration}
                                </span>
                                <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                    <BookOpen size={14} className="text-purple-500" /> {course.lessons?.length || 0} Lessons
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Daily Affirmation Section */}
            <div className="mt-20 glass-panel p-10 rounded-[40px] border border-white/10 text-center relative overflow-hidden mx-4">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent"></div>
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-yellow-500/10 rounded-full blur-[80px]"></div>
                
                <div className="relative z-10">
                    <BookOpen size={40} className="text-yellow-200 mx-auto mb-6 opacity-80" />
                    <h3 className="text-lg font-medium text-yellow-200/80 mb-4 uppercase tracking-widest text-xs">Daily Wisdom</h3>
                    <p className="text-2xl md:text-3xl text-white font-light italic max-w-3xl mx-auto leading-normal">
                        "The only way out is through. You are stronger than you know, and this feeling is temporary."
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Learn;
