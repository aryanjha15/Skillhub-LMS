import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import CourseCard from '../components/CourseCard';
import { axiosInstance } from '../api/axios';

const Catalog = () => {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedPrice, setSelectedPrice] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');
    const [sortBy, setSortBy] = useState('-createdAt');
    const [page, setPage] = useState(1);
    const limit = 6;

    // Fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const res = await axiosInstance.get('/categories');
            return res.data.data;
        }
    });

    // Fetch courses with active filters
    const { data: coursesData, isLoading, isError } = useQuery({
        queryKey: ['courses', search, selectedCategory, selectedPrice, selectedLevel, sortBy, page],
        queryFn: async () => {
            const params = {
                page,
                limit,
                sort: sortBy,
                isPublished: true
            };
            if (search) params.search = search;
            if (selectedCategory) params.category = selectedCategory;
            if (selectedPrice) params.priceType = selectedPrice;
            if (selectedLevel) params.level = selectedLevel;

            const res = await axiosInstance.get('/courses', { params });
            return res.data;
        },
        keepPreviousData: true
    });

    const courses = coursesData?.data || [];
    const totalCourses = coursesData?.meta?.total || 0;
    const totalPages = Math.ceil(totalCourses / limit);

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Page Header */}
                <div className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold text-dark mb-4">Explore Courses</h1>
                    <p className="text-gray-500 text-lg">Find the perfect course to advance your career.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar / Filters */}
                    <div className="w-full lg:w-1/4">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
                            <div className="flex items-center gap-2 font-bold text-lg mb-6 text-dark border-b pb-4">
                                <Filter size={20} />
                                Filters
                            </div>
                            
                            {/* Categories Filter */}
                            <div className="mb-6">
                                <h3 className="font-semibold text-gray-700 mb-3">Category</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                        <input 
                                            type="radio" 
                                            name="category" 
                                            checked={selectedCategory === ''} 
                                            onChange={() => { setSelectedCategory(''); setPage(1); }} 
                                            className="text-primary-500 focus:ring-primary-500" 
                                        />
                                        <span>All Categories</span>
                                    </label>
                                    {categoriesData?.map(cat => (
                                        <label key={cat._id} className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                            <input 
                                                type="radio" 
                                                name="category" 
                                                checked={selectedCategory === cat._id}
                                                onChange={() => { setSelectedCategory(cat._id); setPage(1); }}
                                                className="text-primary-500 focus:ring-primary-500" 
                                            />
                                            <span>{cat.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Price Filter */}
                            <div className="mb-6">
                                <h3 className="font-semibold text-gray-700 mb-3">Price</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                        <input 
                                            type="radio" 
                                            name="price" 
                                            checked={selectedPrice === ''} 
                                            onChange={() => { setSelectedPrice(''); setPage(1); }} 
                                            className="text-primary-500 focus:ring-primary-500" 
                                        />
                                        <span>All</span>
                                    </label>
                                    <label className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                        <input 
                                            type="radio" 
                                            name="price" 
                                            checked={selectedPrice === 'free'} 
                                            onChange={() => { setSelectedPrice('free'); setPage(1); }} 
                                            className="text-primary-500 focus:ring-primary-500" 
                                        />
                                        <span>Free</span>
                                    </label>
                                    <label className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                        <input 
                                            type="radio" 
                                            name="price" 
                                            checked={selectedPrice === 'paid'} 
                                            onChange={() => { setSelectedPrice('paid'); setPage(1); }} 
                                            className="text-primary-500 focus:ring-primary-500" 
                                        />
                                        <span>Paid</span>
                                    </label>
                                </div>
                            </div>

                            {/* Level Filter */}
                            <div>
                                <h3 className="font-semibold text-gray-700 mb-3">Difficulty Level</h3>
                                <div className="space-y-2">
                                    {['', 'Beginner', 'Intermediate', 'Advanced'].map(lvl => (
                                        <label key={lvl} className="flex items-center space-x-2 text-gray-600 cursor-pointer hover:text-primary-600">
                                            <input 
                                                type="radio" 
                                                name="level" 
                                                checked={selectedLevel === lvl} 
                                                onChange={() => { setSelectedLevel(lvl); setPage(1); }} 
                                                className="text-primary-500 focus:ring-primary-500" 
                                            />
                                            <span>{lvl === '' ? 'All Levels' : lvl}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content (Course Grid) */}
                    <div className="w-full lg:w-3/4">
                        {/* Search and Sort Toolbar */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="relative w-full sm:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                                <input 
                                    type="text" 
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                    placeholder="Search by title or instructor..." 
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800"
                                />
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>Sort by:</span>
                                <select 
                                    value={sortBy} 
                                    onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                                    className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/50 cursor-pointer text-sm font-semibold text-gray-700"
                                >
                                    <option value="-createdAt">Newest</option>
                                    <option value="popular">Most Popular</option>
                                    <option value="rating">Highest Rated</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                </select>
                            </div>
                        </div>

                        {/* Loading / Error states */}
                        {isLoading ? (
                            <div className="text-center py-20 text-gray-500">Loading catalog courses...</div>
                        ) : isError ? (
                            <div className="text-center py-20 text-red-500">Error loading courses. Please try again.</div>
                        ) : courses.length === 0 ? (
                            <div className="text-center py-20 text-gray-500">No courses match the selected filters.</div>
                        ) : (
                            <>
                                {/* Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {courses.map(course => (
                                        <CourseCard key={course._id} course={course} />
                                    ))}
                                </div>

                                {/* Pagination Controls */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center mt-12 space-x-4">
                                        <button
                                            disabled={page === 1}
                                            onClick={() => setPage(p => Math.max(p - 1, 1))}
                                            className="p-2 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition disabled:opacity-50"
                                        >
                                            <ChevronLeft size={20} />
                                        </button>
                                        <span className="text-sm font-bold text-gray-600">
                                            Page {page} of {totalPages}
                                        </span>
                                        <button
                                            disabled={page === totalPages}
                                            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                                            className="p-2 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition disabled:opacity-50"
                                        >
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Catalog;
