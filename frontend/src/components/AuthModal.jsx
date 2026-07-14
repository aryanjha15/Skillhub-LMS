import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { X, Mail, Lock, User, UserCheck } from 'lucide-react';
import { axiosInstance } from '../api/axios';
import { useAuth } from '../store/auth-context';

const AuthModal = ({ isOpen, onClose, initialTab = 'login' }) => {
    const { login } = useAuth();
    const [tab, setTab] = useState(initialTab); // 'login' or 'signup'
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Student'
    });
    const [error, setError] = useState('');

    const loginMutation = useMutation({
        mutationFn: async (credentials) => {
            const res = await axiosInstance.post('/auth/login', credentials);
            return res.data;
        },
        onSuccess: (data) => {
            login(data.data.user, data.data.accessToken);
            onClose();
        },
        onError: (err) => {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        }
    });

    const registerMutation = useMutation({
        mutationFn: async (userData) => {
            const res = await axiosInstance.post('/auth/register', userData);
            return res.data;
        },
        onSuccess: (data) => {
            login(data.data.user, data.data.accessToken);
            onClose();
        },
        onError: (err) => {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        }
    });

    if (!isOpen) return null;

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (tab === 'login') {
            loginMutation.mutate({
                email: formData.email,
                password: formData.password
            });
        } else {
            registerMutation.mutate(formData);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

            {/* Modal Box */}
            <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-gray-100 z-10 mx-4 transition-all duration-300 transform scale-100">
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
                >
                    <X size={20} />
                </button>

                {/* Tab Switcher */}
                <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-8">
                    <button
                        type="button"
                        onClick={() => { setTab('login'); setError(''); }}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition ${tab === 'login' ? 'bg-white text-dark shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={() => { setTab('signup'); setError(''); }}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition ${tab === 'signup' ? 'bg-white text-dark shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Sign Up
                    </button>
                </div>

                <h2 className="text-2xl font-black text-dark mb-2 text-center">
                    {tab === 'login' ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-sm text-gray-500 text-center mb-6">
                    {tab === 'login' ? 'Log in to continue your learning journey' : 'Start learning and building today'}
                </p>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm p-4 rounded-xl mb-4 font-semibold border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {tab === 'signup' && (
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <User size={18} />
                                </span>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800"
                                    placeholder="Jane Doe"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                <Mail size={18} />
                            </span>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800"
                                placeholder="name@domain.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                <Lock size={18} />
                            </span>
                            <input
                                type="password"
                                name="password"
                                required
                                minLength={8}
                                value={formData.password}
                                onChange={handleInputChange}
                                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {tab === 'signup' && (
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Are you a...</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                    <UserCheck size={18} />
                                </span>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition text-sm text-gray-800 cursor-pointer appearance-none"
                                >
                                    <option value="Student">Student</option>
                                    <option value="Instructor">Instructor</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loginMutation.isLoading || registerMutation.isLoading}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-primary-500/20 disabled:opacity-50 mt-6"
                    >
                        {loginMutation.isLoading || registerMutation.isLoading ? 'Processing...' : tab === 'login' ? 'Login' : 'Create Account'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthModal;
