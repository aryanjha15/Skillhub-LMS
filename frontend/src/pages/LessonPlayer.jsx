import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, CheckCircle, ArrowLeft, Clock, FileText, Check } from 'lucide-react';
import { axiosInstance, axiosPrivate } from '../api/axios';
import { useAuth } from '../store/auth-context';

const LessonPlayer = () => {
    const { courseId } = useParams();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [currentLesson, setCurrentLesson] = useState(null);

    // 1. Fetch Course details
    const { data: course, isLoading: isCourseLoading } = useQuery({
        queryKey: ['course', courseId],
        queryFn: async () => {
            const res = await axiosInstance.get(`/courses/${courseId}`);
            return res.data.data;
        }
    });

    // 2. Fetch User enrollment details
    const { data: enrollment, isLoading: isEnrollmentLoading } = useQuery({
        queryKey: ['enrollment', courseId, user?._id],
        queryFn: async () => {
            const res = await axiosPrivate.get(`/enrollments/course/${courseId}`);
            return res.data.data;
        },
        enabled: !!user
    });

    // 3. Mark Lesson as Completed Mutation
    const completeLessonMutation = useMutation({
        mutationFn: async (lessonId) => {
            const res = await axiosPrivate.post('/enrollments/progress', { courseId, lessonId });
            return res.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['enrollment', courseId] });
        }
    });

    // Flat list of lessons in order to handle Next / Prev
    const allLessons = useMemo(() => {
        if (!course?.sections) return [];
        return course.sections.flatMap(sec =>
            sec.lessons?.map(les => ({ ...les, sectionTitle: sec.title })) || []
        );
    }, [course?.sections]);

    // Set default lesson to first one if none selected
    useEffect(() => {
        if (allLessons.length > 0 && !currentLesson) {
            setCurrentLesson(allLessons[0]);
        }
    }, [allLessons, currentLesson]);

    if (isCourseLoading || isEnrollmentLoading) {
        return <div className="text-center py-20 text-gray-500">Loading classroom...</div>;
    }

    if (!enrollment?.enrolled) {
        return (
            <div className="max-w-md mx-auto my-20 p-8 bg-white border border-gray-200 rounded-3xl text-center shadow-sm">
                <h2 className="text-xl font-bold text-dark mb-4 font-black">Access Denied</h2>
                <p className="text-gray-500 mb-6 text-sm">You must be enrolled in this course to access the classroom.</p>
                <Link to={`/courses/${courseId}`} className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-6 py-3 rounded-xl transition text-sm">
                    View Course Details
                </Link>
            </div>
        );
    }

    const completedLessonIds = enrollment?.completedLessons || [];
    const progress = enrollment?.progress || 0;

    const handleLessonSelect = (lesson) => {
        setCurrentLesson(lesson);
    };

    const handleMarkComplete = () => {
        if (!currentLesson) return;
        completeLessonMutation.mutate(currentLesson._id);

        // Find next lesson
        const currIdx = allLessons.findIndex(l => l._id === currentLesson._id);
        if (currIdx !== -1 && currIdx < allLessons.length - 1) {
            // Wait slightly before switching to let success cache invalidate
            setTimeout(() => {
                setCurrentLesson(allLessons[currIdx + 1]);
            }, 300);
        }
    };

    const isCurrentCompleted = currentLesson ? completedLessonIds.includes(currentLesson._id) : false;

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-dark pt-16">
            
            {/* Main Player Column */}
            <div className="flex-1 flex flex-col p-4 md:p-6 lg:p-10 space-y-6">
                
                {/* Back button and title */}
                <div className="flex items-center justify-between text-gray-400">
                    <Link to={`/courses/${courseId}`} className="hover:text-white flex items-center gap-2 text-sm font-bold transition">
                        <ArrowLeft size={16} />
                        Back to Syllabus
                    </Link>
                    <span className="text-xs bg-white/10 text-gray-300 px-3 py-1 rounded-full font-bold">
                        {progress}% Completed
                    </span>
                </div>

                {currentLesson ? (
                    <div className="space-y-6 flex-grow flex flex-col">
                        {/* Styled Video Player Wrapper */}
                        <div className="relative aspect-video w-full bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/5">
                            <video
                                key={currentLesson._id}
                                src={currentLesson.videoUrl}
                                controls
                                className="w-full h-full object-contain"
                                poster={course?.thumbnail}
                            />
                        </div>

                        {/* Title and Actions */}
                        <div className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="space-y-1">
                                <span className="text-xs text-primary-400 font-bold uppercase tracking-wider">
                                    {currentLesson.sectionTitle}
                                </span>
                                <h2 className="text-xl md:text-2xl font-black text-white">{currentLesson.title}</h2>
                                <p className="text-xs text-gray-400 flex items-center gap-1.5 pt-1">
                                    <Clock size={12} /> {currentLesson.duration} min
                                </p>
                            </div>
                            
                            <button
                                onClick={handleMarkComplete}
                                disabled={isCurrentCompleted || completeLessonMutation.isLoading}
                                className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm transition shadow-md ${isCurrentCompleted ? 'bg-green-500/20 text-green-400 border border-green-500/20' : 'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-500/20'}`}
                            >
                                {isCurrentCompleted ? (
                                    <>
                                        <Check size={16} />
                                        <span>Completed</span>
                                    </>
                                ) : completeLessonMutation.isLoading ? (
                                    <span>Updating...</span>
                                ) : (
                                    <>
                                        <CheckCircle size={16} />
                                        <span>Complete & Next</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Lesson Resources */}
                        {currentLesson.resources && currentLesson.resources.length > 0 && (
                            <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                                <h3 className="text-sm font-bold text-white mb-4">Lesson Resources</h3>
                                <div className="space-y-2">
                                    {currentLesson.resources.map((res, idx) => (
                                        <a 
                                            key={idx} 
                                            href={res.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-xs text-primary-300 hover:underline hover:text-primary-400 transition"
                                        >
                                            <FileText size={14} />
                                            {res.name}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex-grow flex items-center justify-center text-gray-400 italic">
                        Select a lecture from the sidebar to begin learning.
                    </div>
                )}
            </div>

            {/* Sidebar Lecture Directory */}
            <div className="w-full lg:w-80 bg-white/5 border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col">
                <div className="p-6 border-b border-white/5 bg-black/20">
                    <h3 className="font-bold text-white text-base">Course Lectures</h3>
                </div>
                <div className="flex-grow overflow-y-auto p-4 space-y-4">
                    {course?.sections?.map((section) => (
                        <div key={section._id} className="space-y-2">
                            <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider px-2">
                                {section.title}
                            </h4>
                            <div className="space-y-1">
                                {section.lessons?.map((lesson) => {
                                    const isSelected = currentLesson?._id === lesson._id;
                                    const isCompleted = completedLessonIds.includes(lesson._id);

                                    return (
                                        <button
                                            key={lesson._id}
                                            onClick={() => handleLessonSelect({ ...lesson, sectionTitle: section.title })}
                                            className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between text-xs ${isSelected ? 'bg-primary-600 text-white font-bold shadow-md shadow-primary-500/10' : 'text-gray-300 hover:bg-white/5'}`}
                                        >
                                            <div className="flex items-center gap-2.5 max-w-[80%]">
                                                {isCompleted ? (
                                                    <CheckCircle size={14} className={isSelected ? 'text-white' : 'text-green-500'} />
                                                ) : (
                                                    <Play size={14} className="text-gray-500 shrink-0" />
                                                )}
                                                <span className="truncate">{lesson.title}</span>
                                            </div>
                                            <span className={`text-[10px] ${isSelected ? 'text-primary-200' : 'text-gray-500'}`}>
                                                {lesson.duration}m
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default LessonPlayer;
