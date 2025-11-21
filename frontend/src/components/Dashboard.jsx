import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, AlertTriangle, Wand2, Save, Download, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const Dashboard = ({ initialData, filename, onBack }) => {
    const [data, setData] = useState(initialData.full_data || []);
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [qualityScore, setQualityScore] = useState(null);

    useEffect(() => {
        analyzeData();
    }, []);

    const analyzeData = async () => {
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:8000/analyze', { data: initialData.full_data });
            setSuggestions(response.data.suggestions);
            setQualityScore(response.data.quality_score);
        } catch (err) {
            console.error("Analysis failed", err);
        } finally {
            setLoading(false);
        }
    };

    const applyCorrection = async (correction) => {
        try {
            const response = await axios.post('http://localhost:8000/clean', {
                data: data,
                corrections: [correction]
            });
            setData(response.data.cleaned_data);
            // Remove applied suggestion
            setSuggestions(suggestions.filter(s => s !== correction));

            // Re-analyze to update score (optional, but good for feedback)
            const newAnalysis = await axios.post('http://localhost:8000/analyze', { data: response.data.cleaned_data });
            setQualityScore(newAnalysis.data.quality_score);

        } catch (err) {
            console.error("Correction failed", err);
        }
    };

    const handleExport = async () => {
        try {
            const response = await axios.post('http://localhost:8000/export',
                { data: data },
                {
                    responseType: 'blob',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `cleaned_${filename}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Export failed", err);
            alert("Failed to export file. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <header className="bg-white shadow-sm rounded-xl p-4 mb-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={20} className="text-gray-600" />
                        </button>
                    )}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Data Dashboard</h1>
                        <p className="text-gray-500 text-sm">Editing: {filename}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {qualityScore !== null && (
                        <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
                            <span className="text-sm text-indigo-600 font-semibold">Quality Score:</span>
                            <span className={`text-xl font-bold ${qualityScore >= 90 ? 'text-green-600' :
                                qualityScore >= 70 ? 'text-amber-500' : 'text-red-500'
                                }`}>
                                {qualityScore}%
                            </span>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            onClick={analyzeData}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                        >
                            <Wand2 size={18} /> Re-Analyze
                        </button>
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            <Download size={18} /> Export
                        </button>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar / Suggestions */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                            <AlertTriangle size={18} className="text-amber-500" />
                            AI Suggestions ({suggestions.length})
                        </h3>

                        <div className="space-y-3">
                            {suggestions.length === 0 && !loading && (
                                <p className="text-gray-400 text-sm text-center py-4">No issues found! Your data looks great.</p>
                            )}

                            {suggestions.map((suggestion, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow bg-white"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold px-2 py-1 bg-amber-100 text-amber-700 rounded-full uppercase">
                                            {suggestion.type}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                                    <button
                                        onClick={() => applyCorrection(suggestion)}
                                        className="w-full py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 transition-colors flex justify-center items-center gap-2"
                                    >
                                        <Wand2 size={14} /> {suggestion.action_label || "Fix Issue"}
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Data View */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {data.length > 0 && Object.keys(data[0]).map((key) => (
                                            <th key={key} className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider border-b">
                                                {key}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {data.slice(0, 50).map((row, i) => (
                                        <tr key={i} className="hover:bg-gray-50 transition-colors">
                                            {Object.values(row).map((val, j) => (
                                                <td key={j} className="p-4 text-sm text-gray-700 whitespace-nowrap">
                                                    {val === null || val === '' ? (
                                                        <span className="text-red-300 italic">null</span>
                                                    ) : (
                                                        String(val)
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {data.length === 0 && (
                                <div className="p-10 text-center text-gray-400">
                                    No data to display
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t bg-gray-50 text-xs text-gray-500 text-center">
                            Showing first 50 rows
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
