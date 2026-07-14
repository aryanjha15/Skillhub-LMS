import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, Play, Award, Globe, BookOpen, Clock, AlertCircle } from 'lucide-react';
import { axiosInstance, axiosPrivate } from '../api/axios';
import { useAuth } from '../store/auth-context';

const CourseDetail = () => {
    const { id: courseId } = useParams();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [reviewError, setReviewError] = useState('');

    // 1. Fetch Course details
    const { data: course, isLoading: isCourseLoading, isError: isCourseError } = useQuery({
        queryKey: ['course', courseId],
        queryFn: async () => {
            const res = await axiosInstance.get(`/courses/${courseId}`);
            return res.data.data;
        }
    });

    // 2. Check user enrollment status
    const { data: enrollmentData } = useQuery({
        queryKey: ['enrollment', courseId, user?._id],
        queryFn: async () => {
            const res = await axiosPrivate.get(`/enrollments/course/${courseId}`);
            return res.data.data;
        },
        enabled: !!user // Only run if user is logged in
    });

    // 3. Fetch course reviews
    const { data: reviews = [] } = useQuery({
        queryKey: ['reviews', courseId],
        queryFn: async () => {
            const res = await axiosInstance.get(`/courses/${courseId}/reviews`);
            return res.data.data;
        }
    });

    // 4. Enroll Mutation
    const enrollMutation = useMutation({
        mutationFn: async () => {
            const res = await axiosPrivate.post('/enrollments', { courseId });
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['enrollment', courseId] });
            queryClient.invalidateQueries({ queryKey: ['myEnrollments'] });
        }
    });

    // 5. Submit Review Mutation
    const reviewMutation = useMutation({
        mutationFn: async (reviewPayload) => {
            const res = await axiosPrivate.post(`/courses/${courseId}/reviews`, reviewPayload);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews', courseId] });
            queryClient.invalidateQueries({ queryKey: ['course', courseId] }); // update average rating on course
            setComment('');
            setRating(5);
        },
        onError: (err) => {
            setReviewError(err.response?.data?.message || 'Failed to submit review');
        }
    });

    if (isCourseLoading) return <div className="text-center py-20 text-gray-500">Loading course details...</div>;
    if (isCourseError || !course) return <div className="text-center py-20 text-red-500">Course not found or loading failed.</div>;

    const isEnrolled = enrollmentData?.enrolled || false;
    const progress = enrollmentData?.progress || 0;

    // Check if current user has already reviewed
    const hasReviewed = reviews.some(r => r.student?._id === user?._id);

    const handleEnroll = () => {
        if (!user) {
            alert('Please log in first to enroll in this course.');
            return;
        }
        enrollMutation.mutate();
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        setReviewError('');
        reviewMutation.mutate({ rating, comment });
    };

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            {/* Course Header Banner */}
            <div className="bg-dark text-white py-12 md:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-10 items-center">
                    
                    {/* Course Summary */}
                    <div className="flex-1 space-y-4">
                        <span className="bg-primary-500/20 text-primary-300 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">
                            {course.category?.name || 'Category'}
                        </span>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">{course.title}</h1>
                        <p className="text-gray-300 text-lg md:text-xl font-normal leading-relaxed max-w-3xl">{course.description}</p>
                        
                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-300 pt-2">
                            <div className="flex items-center space-x-1.5 text-amber-400 font-semibold">
                                <Star size={18} className="fill-current" />
                                <span>{course.averageRating?.toFixed(1) || '0.0'} ({reviews.length} reviews)</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Award size={18} className="text-primary-400" />
                                <span>{course.level} Level</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Globe size={18} className="text-teal-400" />
                                <span>{course.language}</span>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3 pt-4">
                            <img 
                                src={course.instructor?.avatar || 'https://via.placeholder.com/150'} 
                                alt={course.instructor?.name}
                                className="w-10 h-10 rounded-full border-2 border-white/20"
                            />
                            <div>
                                <p className="text-xs text-gray-400 font-bold">Created by</p>
                                <p className="text-sm font-bold text-white">{course.instructor?.name || 'Instructor'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Pricing / Enrollment Card */}
                    <div className="w-full md:w-80 bg-white rounded-3xl p-6 shadow-2xl border border-gray-100 text-dark flex flex-col items-center">
                        <img 
                            src={course.thumbnail} 
                            alt={course.title}
                            className="w-full h-44 object-cover rounded-2xl shadow-sm mb-6"
                        />
                        <div className="w-full text-center mb-6">
                            <span className="text-gray-400 text-sm font-bold">Course Price</span>
                            <h2 className="text-4xl font-black text-dark mt-1">
                                {course.price === 0 ? 'Free' : `$${course.price}`}
                            </h2>
                        </div>

                        {isEnrolled ? (
                            <div className="w-full space-y-4">
                                <div className="bg-green-50 text-green-700 p-4 rounded-2xl border border-green-100 flex items-center gap-3">
                                    <div className="bg-green-500 text-white p-1 rounded-full"><BookOpen size={16} /></div>
                                    <div className="flex-1">
                                        <p className="text-xs font-bold uppercase tracking-wide">You are enrolled!</p>
                                        <p className="text-sm font-bold">{progress}% completed</p>
                                    </div>
                                </div>
                                <Link 
                                    to={`/courses/${courseId}/learn`} 
                                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl transition shadow-lg shadow-primary-500/20 text-center flex items-center justify-center gap-2"
                                >
                                    <Play size={18} className="fill-current" />
                                    <span>Go to Course</span>
                                </Link>
                            </div>
                        ) : (
                            <button 
                                onClick={handleEnroll}
                                disabled={enrollMutation.isLoading}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl transition shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2"
                            >
                                {enrollMutation.isLoading ? 'Enrolling...' : 'Enroll Now'}
                            </button>
                        )}
                    </div>

                </div>
            </div>

            {/* Course Content & Reviews */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Syllabus and Objectives */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* Objectives */}
                    {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-dark mb-4">What you'll learn</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {course.whatYouWillLearn.map((objective, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-gray-600 text-sm">
                                        <span className="text-green-500 mt-1 font-bold">✓</span>
                                        <span>{objective}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Syllabus / Sections & Lessons */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-dark mb-6">Course Syllabus</h2>
                        
                        {course.sections && course.sections.length > 0 ? (
                            <div className="space-y-6">
                                {course.sections.map((section, _sIdx) => (
                                    <div key={section._id} className="border border-gray-100 rounded-2xl overflow-hidden">
                                        <div className="bg-gray-50/80 px-6 py-4 flex justify-between items-center border-b border-gray-100">
                                            <div>
                                                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Section {section.order}</span>
                                                <h3 className="font-bold text-dark text-base">{section.title}</h3>
                                            </div>
                                            <span className="text-xs bg-white text-gray-500 border border-gray-200 px-2.5 py-1 rounded-full font-bold">
                                                {section.lessons?.length || 0} lectures
                                            </span>
                                        </div>
                                        <div className="divide-y divide-gray-100">
                                            {section.lessons?.map((lesson, _lIdx) => (
                                                <div key={lesson._id} className="px-6 py-3.5 flex justify-between items-center hover:bg-gray-50/40 transition">
                                                    <div className="flex items-center gap-3 text-sm text-gray-700">
                                                        <Play size={14} className="text-gray-400" />
                                                        <span className="font-medium">{lesson.title}</span>
                                                    </div>
                                                    <span className="text-xs text-gray-400 flex items-center gap-1">
                                                        <Clock size={12} /> {lesson.duration} min
                                                    </span>
                                                </div>
                                            ))}
                                            {(!section.lessons || section.lessons.length === 0) && (
                                                <p className="p-4 text-xs text-gray-400 italic">No lectures in this section yet.</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 italic">No content available for this course yet.</p>
                        )}
                    </div>

                    {/* Requirements */}
                    {course.requirements && course.requirements.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-dark mb-4">Requirements</h2>
                            <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
                                {course.requirements.map((req, idx) => (
                                    <li key={idx}>{req}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Sidebar - Reviews Section */}
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-dark mb-6">Student Reviews</h2>

                        {/* Submit Review Form */}
                        {isEnrolled && !hasReviewed && (
                            <form onSubmit={handleReviewSubmit} className="mb-8 border-b pb-6 border-gray-100">
                                <h3 className="font-bold text-sm text-gray-700 mb-3">Leave a Review</h3>
                                {reviewError && (
                                    <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-3 flex items-center gap-2">
                                        <AlertCircle size={14} />
                                        <span>{reviewError}</span>
                                    </div>
                                )}
                                <div className="flex items-center space-x-1.5 mb-4">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            type="button"
                                            key={star}
                                            onClick={() => setRating(star)}
                                            className={`focus:outline-none transition ${rating >= star ? 'text-amber-400' : 'text-gray-200'}`}
                                        >
                                            <Star size={24} className="fill-current" />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    required
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share your thoughts about this course..."
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800 mb-3"
                                    rows={3}
                                />
                                <button
                                    type="submit"
                                    disabled={reviewMutation.isLoading}
                                    className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-4 py-2 rounded-xl transition text-xs disabled:opacity-50"
                                >
                                    Submit Review
                                </button>
                            </form>
                        )}

                        {/* Reviews List */}
                        <div className="space-y-4">
                            {reviews.length > 0 ? (
                                reviews.map((review) => (
                                    <div key={review._id} className="border-b border-gray-50 pb-4 last:border-b-0 last:pb-0">
                                        <div className="flex items-center gap-2 mb-2">
                                            <img 
                                                src={review.student?.avatar || 'https://via.placeholder.com/150'} 
                                                alt={review.student?.name}
                                                className="w-8 h-8 rounded-full"
                                            />
                                            <div>
                                                <h4 className="font-bold text-xs text-dark">{review.student?.name}</h4>
                                                <div className="flex text-amber-400">
                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                        <Star 
                                                            key={i} 
                                                            size={12} 
                                                            className={i < review.rating ? 'fill-current' : 'text-gray-200'} 
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-gray-600 text-xs leading-relaxed">{review.comment}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-xs italic">No reviews yet. Be the first to review!</p>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CourseDetail;
