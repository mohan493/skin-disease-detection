import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Activity, Zap, ArrowRight, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    return (
        <div className="bg-slate-50 min-h-[calc(100vh-64px)] overflow-hidden relative">
            <div className="absolute inset-0 bg-grid-slate-200 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] bg-[length:20px_20px] -z-10 pointer-events-none" />

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center lg:text-left lg:flex lg:items-center lg:justify-between">
                <div className="lg:w-1/2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 mb-6">
                            <span className="flex h-2 w-2 rounded-full bg-primary-600 mr-2"></span>
                            AI-Powered Dermatology
                        </span>
                        <h1 className="text-4xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                            Advanced Skin Health <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">
                                Analysis System
                            </span>
                        </h1>
                        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            Leverage state-of-the-art AI to detect skin conditions instantly.
                            Get early insights and personalized recommendations with our secure and private platform.
                        </p>

                        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <Link to="/signup" className="btn-primary flex items-center justify-center px-8 py-3 text-lg">
                                Start Analysis <ArrowRight className="ml-2 w-5 h-5" />
                            </Link>
                            <Link to="/login" className="btn-secondary flex items-center justify-center px-8 py-3 text-lg">
                                Log In
                            </Link>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 text-slate-700">
                        <div className="flex flex-col items-center lg:items-start p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                            <Zap className="h-8 w-8 text-yellow-500 mb-3" />
                            <h3 className="font-bold">Instant Results</h3>
                            <p className="text-sm text-slate-500 mt-1">Real-time AI analysis of skin images.</p>
                        </div>
                        <div className="flex flex-col items-center lg:items-start p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                            <ShieldCheck className="h-8 w-8 text-green-500 mb-3" />
                            <h3 className="font-bold">Secure & Private</h3>
                            <p className="text-sm text-slate-500 mt-1">Your medical data is encrypted and safe.</p>
                        </div>
                        <div className="flex flex-col items-center lg:items-start p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                            <Eye className="h-8 w-8 text-blue-500 mb-3" />
                            <h3 className="font-bold">Multiple Conditions</h3>
                            <p className="text-sm text-slate-500 mt-1">Detects Acne, Psoriasis, Ringworm & more.</p>
                        </div>
                    </div>
                </div>

                {/* Hero Image / Illustration */}
                <motion.div
                    className="lg:w-1/2 mt-12 lg:mt-0 relative"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                >
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10" />
                        <img
                            src="https://images.unsplash.com/photo-1576091160550-217358c7e618?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                            alt="Medical Technology"
                            className="w-full h-auto object-cover transform hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute bottom-6 left-6 z-20 text-white">
                            <div className="flex items-center space-x-2 mb-1">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                <span className="text-xs font-semibold uppercase tracking-wider">System Online</span>
                            </div>
                            <p className="font-bold text-lg">AI Diagnostic Engine Ready</p>
                        </div>
                    </div>

                    {/* Floating Card */}
                    <motion.div
                        className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-slate-100 max-w-xs z-30 hidden lg:block"
                        animate={{ y: [0, -10, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    >
                        <div className="flex items-center space-x-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                <Activity size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-slate-800">Confidence Score</div>
                                <div className="text-xs text-slate-500">Analysis Precision</div>
                            </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 mb-1">
                            <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '98%' }}></div>
                        </div>
                        <div className="flex justify-between text-xs font-medium">
                            <span>98.5%</span>
                            <span className="text-green-600">High Accuracy</span>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};

export default Home;
