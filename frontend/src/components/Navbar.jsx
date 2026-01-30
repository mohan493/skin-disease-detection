import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Activity, User, LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path ? 'text-primary-600 bg-primary-50' : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50';
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">

                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2 group">
                        <div className="bg-primary-600 p-1.5 rounded-lg group-hover:bg-primary-700 transition-colors">
                            <Activity className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
                            DermaAI
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-4">
                        {user ? (
                            <>
                                <Link to="/dashboard" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard')}`}>
                                    Dashboard
                                </Link>
                                <Link to="/predict" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/predict')}`}>
                                    Analyze Skin
                                </Link>
                                <Link to="/hospitals" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/hospitals')}`}>
                                    Find Hospitals
                                </Link>
                                <div className="h-6 w-px bg-slate-200 mx-2"></div>
                                <div className="flex items-center space-x-3">
                                    <span className="text-sm font-medium text-slate-700 flex items-center">
                                        <User className="w-4 h-4 mr-1 text-slate-400" />
                                        {user.username}
                                    </span>
                                    <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-red-600 transition-colors font-medium">
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium text-sm px-3 py-2">
                                    Login
                                </Link>
                                <Link to="/signup" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-all shadow-md hover:shadow-lg text-sm font-medium">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-slate-500 hover:text-primary-600 p-2">
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white border-b border-slate-200 animate-slide-up">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 shadow-inner">
                        {user ? (
                            <>
                                <Link to="/dashboard" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-primary-600 hover:bg-primary-50">
                                    Dashboard
                                </Link>
                                <Link to="/predict" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-primary-600 hover:bg-primary-50">
                                    Analyze Skin
                                </Link>
                                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-primary-600 hover:bg-primary-50">
                                    Login
                                </Link>
                                <Link to="/signup" className="block px-3 py-2 rounded-md text-base font-medium text-primary-600 bg-primary-50">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
