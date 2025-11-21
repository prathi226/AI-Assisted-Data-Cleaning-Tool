import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, FileSpreadsheet, FileText } from 'lucide-react';

const WelcomeScreen = ({ onSelectMode }) => {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white p-6">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center max-w-3xl"
            >
                <div className="flex justify-center mb-6">
                    <div className="bg-white/20 p-4 rounded-full backdrop-blur-lg">
                        <Sparkles size={48} className="text-yellow-300" />
                    </div>
                </div>
                <h1 className="text-5xl font-bold mb-6 drop-shadow-lg">
                    AI Data & Text Tool
                </h1>
                <p className="text-xl mb-10 text-indigo-100">
                    Choose your tool: Clean messy data or polish your professional writing with AI-powered suggestions.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <motion.button
                        whileHover={{ scale: 1.05, y: -5 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onSelectMode('cleaning')}
                        className="bg-white/10 backdrop-blur-md border-2 border-white/30 p-8 rounded-2xl hover:bg-white/20 transition-all group"
                    >
                        <div className="flex justify-center mb-4">
                            <div className="bg-blue-500/30 p-4 rounded-full group-hover:bg-blue-500/50 transition-all">
                                <FileSpreadsheet size={40} />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Data Cleaning</h3>
                        <p className="text-indigo-100 text-sm">
                            Upload CSV files to detect and fix data quality issues
                        </p>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, y: -5 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onSelectMode('grammar')}
                        className="bg-white/10 backdrop-blur-md border-2 border-white/30 p-8 rounded-2xl hover:bg-white/20 transition-all group"
                    >
                        <div className="flex justify-center mb-4">
                            <div className="bg-green-500/30 p-4 rounded-full group-hover:bg-green-500/50 transition-all">
                                <FileText size={40} />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold mb-2">Grammar & Tone Check</h3>
                        <p className="text-indigo-100 text-sm">
                            Analyze text from PDF, DOCX, TXT or direct input
                        </p>
                    </motion.button>
                </div>
            </motion.div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-4xl">
                <FeatureCard
                    icon={<FileSpreadsheet />}
                    title="Smart Analysis"
                    desc="Automatically detects data types and anomalies."
                />
                <FeatureCard
                    icon={<Sparkles />}
                    title="AI Suggestions"
                    desc="Intelligent fixes for data and text quality."
                />
                <FeatureCard
                    icon={<FileText />}
                    title="Multi-Format"
                    desc="Support for CSV, PDF, DOCX, and TXT files."
                />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20"
    >
        <div className="text-indigo-200 mb-3 flex justify-center">{icon}</div>
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <p className="text-sm text-indigo-100 opacity-80">{desc}</p>
    </motion.div>
);

export default WelcomeScreen;
