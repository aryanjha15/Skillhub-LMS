import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import CourseCard from '../components/CourseCard';
import { axiosInstance } from '../api/axios';

const Home = () => {
    // Fetch top 3 highest rated courses
    const { data: coursesData, isLoading } = useQuery({
        queryKey: ['featuredCourses'],
        queryFn: async () => {
            const res = await axiosInstance.get('/courses', {
                params: {
                    limit: 3,
                    sort: '-averageRating',
                    isPublished: true
                }
            });
            return res.data.data;
        }
    });

    const featuredCourses = coursesData || [];

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 flex flex-col md:flex-row items-center">
                    <div className="md:w-1/2 md:pr-12 text-center md:text-left mb-10 md:mb-0">
                        <h1 className="text-4xl md:text-6xl font-black text-dark leading-tight mb-6 tracking-tight">
                            Master your skills, <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-teal-400">
                                shape your future.
                            </span>
                        </h1>
                        <p className="text-lg text-gray-500 mb-8 max-w-xl mx-auto md:mx-0">
                            Join thousands of learners achieving their goals with world-class courses designed by industry experts.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                            <Link to="/courses" className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-4 rounded-full transition shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2">
                                Start Learning <ArrowRight size={20} />
                            </Link>
                            <Link to="/courses" className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-8 py-4 rounded-full transition text-center flex items-center justify-center">
                                Browse Catalog
                            </Link>
                        </div>
                    </div>
                    <div className="md:w-1/2 relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-primary-100 to-teal-50 rounded-full blur-3xl -z-10 opacity-70"></div>
                        <img 
                            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80" 
                            alt="Students learning" 
                            className="rounded-3xl shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 w-full"
                        />
                    </div>
                </div>
            </section>

            {/* Featured Courses Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-dark mb-2">Featured Courses</h2>
                            <p className="text-gray-500">Hand-picked premium courses to jumpstart your career</p>
                        </div>
                        <Link to="/courses" className="hidden sm:flex text-primary-600 font-medium hover:text-primary-700 items-center gap-1 transition">
                            View all <ArrowRight size={16} />
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-10 text-gray-500">Loading featured courses...</div>
                    ) : featuredCourses.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">No courses available.</div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {featuredCourses.map(course => (
                                <CourseCard key={course._id} course={course} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;
