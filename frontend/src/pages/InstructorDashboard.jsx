import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Users, DollarSign, Plus, X, PlusCircle, Video } from 'lucide-react';
import { axiosPrivate, axiosInstance } from '../api/axios';

const InstructorDashboard = () => {
    const queryClient = useQueryClient();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isSyllabusModalOpen, setIsSyllabusModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);

    // Form states for creating a course
    const [newCourse, setNewCourse] = useState({
        title: '',
        description: '',
        price: '0',
        category: '',
        level: 'Beginner',
        language: 'English',
        thumbnail: null
    });
    const [createError, setCreateError] = useState('');

    // Syllabus edit states
    const [newSectionTitle, setNewSectionTitle] = useState('');
    const [newLessonTitle, setNewLessonTitle] = useState('');
    const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
    const [newLessonDuration, setNewLessonDuration] = useState('10');
    const [activeSectionId, setActiveSectionId] = useState(null);

    // Fetch categories for course creation
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const res = await axiosInstance.get('/categories');
            return res.data.data;
        }
    });

    // Fetch instructor courses
    const { data: courses = [], isLoading, isError } = useQuery({
        queryKey: ['instructorCourses'],
        queryFn: async () => {
            const res = await axiosPrivate.get('/courses/instructor/me');
            return res.data.data;
        }
    });

    // Create course mutation (multipart/form-data)
    const createCourseMutation = useMutation({
        mutationFn: async (formData) => {
            const res = await axiosPrivate.post('/courses', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['instructorCourses'] });
            setIsCreateModalOpen(false);
            setNewCourse({
                title: '',
                description: '',
                price: '0',
                category: '',
                level: 'Beginner',
                language: 'English',
                thumbnail: null
            });
        },
        onError: (err) => {
            setCreateError(err.response?.data?.message || 'Failed to create course');
        }
    });

    // Add Section Mutation
    const addSectionMutation = useMutation({
        mutationFn: async ({ courseId, title }) => {
            const res = await axiosPrivate.post(`/courses/${courseId}/sections`, { title });
            return res.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['course', selectedCourse?._id] });
            // Refresh local selectedCourse detail
            refetchSelectedCourse();
            setNewSectionTitle('');
        }
    });

    // Add Lesson Mutation
    const addLessonMutation = useMutation({
        mutationFn: async ({ sectionId, lessonData }) => {
            const res = await axiosPrivate.post(`/sections/${sectionId}/lessons`, lessonData);
            return res.data.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['course', selectedCourse?._id] });
            refetchSelectedCourse();
            setNewLessonTitle('');
            setNewLessonVideoUrl('');
            setNewLessonDuration('10');
            setActiveSectionId(null);
        }
    });

    // Fetch single course details dynamically when managing syllabus
    const refetchSelectedCourse = async () => {
        if (!selectedCourse) return;
        const res = await axiosInstance.get(`/courses/${selectedCourse._id}`);
        setSelectedCourse(res.data.data);
    };

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        setCreateError('');

        if (!newCourse.thumbnail) {
            setCreateError('Thumbnail image is required');
            return;
        }

        const formData = new FormData();
        formData.append('title', newCourse.title);
        formData.append('description', newCourse.description);
        formData.append('price', newCourse.price);
        formData.append('category', newCourse.category || (categories[0]?._id || ''));
        formData.append('level', newCourse.level);
        formData.append('language', newCourse.language);
        formData.append('thumbnail', newCourse.thumbnail);

        createCourseMutation.mutate(formData);
    };

    const handleManageSyllabus = async (courseItem) => {
        setSelectedCourse(courseItem);
        setIsSyllabusModalOpen(true);
        // Fetch detailed course with sections & lessons populated
        const res = await axiosInstance.get(`/courses/${courseItem._id}`);
        setSelectedCourse(res.data.data);
    };

    const handleAddSection = (e) => {
        e.preventDefault();
        if (!newSectionTitle.trim()) return;
        addSectionMutation.mutate({ courseId: selectedCourse._id, title: newSectionTitle });
    };

    const handleAddLesson = (e, sectionId) => {
        e.preventDefault();
        if (!newLessonTitle.trim()) return;
        addLessonMutation.mutate({
            sectionId,
            lessonData: {
                title: newLessonTitle,
                videoUrl: newLessonVideoUrl || undefined,
                duration: Number(newLessonDuration)
            }
        });
    };

    // Calculate aggregated dashboard stats
    const totalCourses = courses.length;
    const totalStudents = courses.reduce((acc, curr) => acc + (curr.totalStudents || 0), 0);
    const totalEarnings = courses.reduce((acc, curr) => acc + ((curr.totalStudents || 0) * curr.price), 0);

    return (
        <div className="bg-gray-50 min-h-screen py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-dark">Instructor Dashboard</h1>
                        <p className="text-gray-500 mt-1">Manage your courses, students, and earnings.</p>
                    </div>
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-5 py-2.5 rounded-lg transition shadow-sm flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Create New Course
                    </button>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="bg-blue-50 text-blue-600 p-4 rounded-xl">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Courses</p>
                            <h3 className="text-2xl font-bold text-dark">{totalCourses}</h3>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="bg-green-50 text-green-600 p-4 rounded-xl">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Students</p>
                            <h3 className="text-2xl font-bold text-dark">{totalStudents}</h3>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="bg-amber-50 text-amber-600 p-4 rounded-xl">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Estimated Earnings</p>
                            <h3 className="text-2xl font-bold text-dark">${totalEarnings.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>

                {/* Course List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h2 className="text-lg font-bold text-dark">Your Courses</h2>
                    </div>
                    
                    {isLoading ? (
                        <div className="text-center py-10 text-gray-500">Loading your courses...</div>
                    ) : isError ? (
                        <div className="text-center py-10 text-red-500">Failed to load courses.</div>
                    ) : courses.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 italic">You haven't created any courses yet.</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {courses.map(course => (
                                <div key={course._id} className="p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-gray-50/40 transition">
                                    <img 
                                        src={course.thumbnail} 
                                        alt={course.title} 
                                        className="w-full sm:w-48 h-32 object-cover rounded-xl shadow-sm"
                                    />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-dark text-lg">{course.title}</h3>
                                            <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full">
                                                Active
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{course.description}</p>
                                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                                            <span className="flex items-center gap-1.5"><Users size={16} className="text-gray-400" /> {course.totalStudents || 0} Students</span>
                                            <span className="flex items-center gap-1.5"><DollarSign size={16} className="text-gray-400" /> {course.price === 0 ? 'Free' : `$${course.price}`}</span>
                                            <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-0.5 rounded">{course.level}</span>
                                        </div>
                                    </div>
                                    <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                                        <button 
                                            onClick={() => handleManageSyllabus(course)}
                                            className="flex-1 sm:flex-none bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 py-2.5 rounded-lg transition text-sm text-center"
                                        >
                                            Manage Syllabus
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>

            {/* Create Course Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)}></div>
                    <div className="relative w-full max-w-xl bg-white rounded-3xl p-8 shadow-2xl z-10 mx-4 overflow-y-auto max-h-[90vh]">
                        <button onClick={() => setIsCreateModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <X size={20} />
                        </button>
                        <h2 className="text-2xl font-black text-dark mb-6">Create New Course</h2>
                        
                        {createError && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm font-semibold">{createError}</div>}
                        
                        <form onSubmit={handleCreateSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Title</label>
                                <input 
                                    type="text" required
                                    value={newCourse.title}
                                    onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm text-gray-800"
                                    placeholder="e.g. Master React in 30 Days"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Description</label>
                                <textarea 
                                    required rows={3}
                                    value={newCourse.description}
                                    onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm text-gray-800"
                                    placeholder="Provide details about the course syllabus, contents, and goals..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price ($)</label>
                                    <input 
                                        type="number" min="0" required
                                        value={newCourse.price}
                                        onChange={(e) => setNewCourse({...newCourse, price: e.target.value})}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm text-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</label>
                                    <select
                                        value={newCourse.category}
                                        onChange={(e) => setNewCourse({...newCourse, category: e.target.value})}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-sm text-gray-800 cursor-pointer"
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(c => (
                                            <option key={c._id} value={c._id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Difficulty</label>
                                    <select
                                        value={newCourse.level}
                                        onChange={(e) => setNewCourse({...newCourse, level: e.target.value})}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-sm text-gray-800 cursor-pointer"
                                    >
                                        <option value="Beginner">Beginner</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Advanced">Advanced</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Thumbnail</label>
                                    <input 
                                        type="file" accept="image/*" required
                                        onChange={(e) => setNewCourse({...newCourse, thumbnail: e.target.files[0]})}
                                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={createCourseMutation.isLoading}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg disabled:opacity-50 mt-4"
                            >
                                {createCourseMutation.isLoading ? 'Creating...' : 'Create Course'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Manage Syllabus Modal */}
            {isSyllabusModalOpen && selectedCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsSyllabusModalOpen(false)}></div>
                    <div className="relative w-full max-w-2xl bg-white rounded-3xl p-8 shadow-2xl z-10 mx-4 overflow-y-auto max-h-[90vh] flex flex-col">
                        <button onClick={() => setIsSyllabusModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                            <X size={20} />
                        </button>
                        
                        <div className="mb-6">
                            <h2 className="text-xl font-black text-dark mb-1">Manage Syllabus</h2>
                            <p className="text-sm text-gray-500">{selectedCourse.title}</p>
                        </div>

                        {/* Add Section Form */}
                        <form onSubmit={handleAddSection} className="flex gap-2 mb-6">
                            <input 
                                type="text" required
                                value={newSectionTitle}
                                onChange={(e) => setNewSectionTitle(e.target.value)}
                                placeholder="New Section Title (e.g. Getting Started)"
                                className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none text-sm text-gray-800"
                            />
                            <button 
                                type="submit"
                                className="bg-dark hover:bg-gray-800 text-white px-4 rounded-xl flex items-center gap-1.5 text-xs font-bold transition"
                            >
                                <Plus size={16} />
                                Add Section
                            </button>
                        </form>

                        {/* List Sections & Lessons */}
                        <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                            {selectedCourse.sections && selectedCourse.sections.length > 0 ? (
                                selectedCourse.sections.map(section => (
                                    <div key={section._id} className="border border-gray-100 rounded-2xl p-4 bg-gray-50/30">
                                        <div className="flex justify-between items-center mb-3">
                                            <h3 className="font-bold text-sm text-dark">{section.title}</h3>
                                            <span className="text-[10px] bg-white border border-gray-200 text-gray-500 font-semibold px-2 py-0.5 rounded-full">
                                                Section {section.order}
                                            </span>
                                        </div>

                                        {/* Lessons List */}
                                        <div className="space-y-2 mb-3">
                                            {section.lessons?.map(lesson => (
                                                <div key={lesson._id} className="bg-white border border-gray-100 rounded-xl p-3 flex justify-between items-center text-xs">
                                                    <span className="font-semibold text-gray-700 flex items-center gap-1.5">
                                                        <Video size={14} className="text-gray-400" />
                                                        {lesson.title}
                                                    </span>
                                                    <span className="text-gray-400 font-bold">{lesson.duration}m</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Add Lesson Block */}
                                        {activeSectionId === section._id ? (
                                            <form onSubmit={(e) => handleAddLesson(e, section._id)} className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="text-xs font-bold text-gray-600">New Lesson Details</h4>
                                                    <button type="button" onClick={() => setActiveSectionId(null)} className="text-gray-400 hover:text-gray-600">
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                                <input 
                                                    type="text" required
                                                    value={newLessonTitle}
                                                    onChange={(e) => setNewLessonTitle(e.target.value)}
                                                    placeholder="Lesson Title (e.g. Variables and Scope)"
                                                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                                                />
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="text"
                                                        value={newLessonVideoUrl}
                                                        onChange={(e) => setNewLessonVideoUrl(e.target.value)}
                                                        placeholder="Video Stream URL (optional)"
                                                        className="flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                                                    />
                                                    <input 
                                                        type="number" min="1" required
                                                        value={newLessonDuration}
                                                        onChange={(e) => setNewLessonDuration(e.target.value)}
                                                        placeholder="Duration (m)"
                                                        className="w-20 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                                                    />
                                                </div>
                                                <button 
                                                    type="submit"
                                                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 rounded-xl text-xs"
                                                >
                                                    Save Lesson
                                                </button>
                                            </form>
                                        ) : (
                                            <button 
                                                onClick={() => setActiveSectionId(section._id)}
                                                className="text-xs text-primary-600 hover:text-primary-700 font-bold flex items-center gap-1 mt-2"
                                            >
                                                <PlusCircle size={14} />
                                                Add Lesson / Lecture
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-xs text-gray-400 italic py-4">No sections added yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InstructorDashboard;
