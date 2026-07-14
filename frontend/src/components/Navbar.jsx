import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Search, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../store/auth-context';
import AuthModal from './AuthModal';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [authModalTab, setAuthModalTab] = useState('login');

    const openAuthModal = (tab) => {
        setAuthModalTab(tab);
        setIsAuthModalOpen(true);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <>
            <nav className="fixed w-full top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        
                        {/* Logo Section */}
                        <Link to="/" className="flex items-center space-x-2 group">
                            <div className="bg-primary-500 p-2 rounded-xl text-white group-hover:bg-primary-600 transition">
                                <BookOpen size={24} />
                            </div>
                            <span className="text-xl font-bold text-dark tracking-tight">SkillHub</span>
                        </Link>

                        {/* Search Bar (Desktop) */}
                        <div className="hidden md:flex flex-1 max-w-md mx-8">
                            <div className="relative w-full">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-full bg-gray-50 focus:bg-white text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all"
                                    placeholder="Search for courses..."
                                />
                            </div>
                        </div>

                        {/* Navigation Links & Auth */}
                        <div className="flex items-center space-x-4">
                            <Link to="/courses" className="text-gray-600 hover:text-primary-600 font-medium transition text-sm">
                                Explore
                            </Link>

                            {user && user.role === 'Student' && (
                                <Link to="/my-enrollments" className="text-gray-600 hover:text-primary-600 font-medium transition text-sm">
                                    My Learning
                                </Link>
                            )}

                            {user && (user.role === 'Instructor' || user.role === 'Admin') && (
                                <Link to="/dashboard" className="text-gray-600 hover:text-primary-600 font-medium transition text-sm">
                                    Instructor Panel
                                </Link>
                            )}
                            
                            {user ? (
                                <div className="flex items-center space-x-4 pl-2 border-l border-gray-200">
                                    <span className="text-sm font-semibold text-gray-700">Hi, {user.name}</span>
                                    <button 
                                        onClick={handleLogout}
                                        className="text-sm text-red-500 hover:text-red-700 font-medium transition flex items-center gap-1.5"
                                    >
                                        <LogOut size={16} />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-2 pl-2 border-l border-gray-200">
                                    <button 
                                        onClick={() => openAuthModal('login')}
                                        className="text-gray-600 hover:text-primary-600 font-medium px-3 py-2 transition flex items-center gap-1.5 text-sm"
                                    >
                                        <LogIn size={16} />
                                        <span>Log in</span>
                                    </button>
                                    <button 
                                        onClick={() => openAuthModal('signup')}
                                        className="bg-dark hover:bg-gray-800 text-white font-medium px-4 py-2 rounded-full transition shadow-md hover:shadow-lg text-sm"
                                    >
                                        Sign up
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Auth Modal */}
            <AuthModal 
                isOpen={isAuthModalOpen} 
                onClose={() => setIsAuthModalOpen(false)} 
                initialTab={authModalTab}
            />
        </>
    );
};

export default Navbar;
