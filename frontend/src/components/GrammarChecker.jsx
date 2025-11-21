import React, { useState } from 'react';
import { Upload, FileText, Share2, Copy, ArrowLeft } from 'lucide-react';

function GrammarChecker({ onBack }) {
    const [text, setText] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const validTypes = ['.pdf', '.docx', '.txt'];
        const fileExt = '.' + file.name.split('.').pop().toLowerCase();

        if (!validTypes.includes(fileExt)) {
            alert('Please upload a PDF, DOCX, or TXT file');
            return;
        }

        setUploadedFile(file);
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/upload-text', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('File upload failed');
            }

            const data = await response.json();
            setText(data.extracted_text);
            setResult(data);
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to process file. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCheck = async () => {
        if (!text.trim()) return;

        setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/analyze-text', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) {
                throw new Error('Analysis failed');
            }

            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error('Error checking text:', error);
            alert('Failed to check text. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleExportWhatsApp = () => {
        if (!result?.corrected_text) return;
        const url = `https://wa.me/?text=${encodeURIComponent(result.corrected_text)}`;
        window.open(url, '_blank');
    };

    const handleCopyToClipboard = () => {
        if (!result?.corrected_text) return;
        navigator.clipboard.writeText(result.corrected_text);
        alert('Copied to clipboard!');
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getScoreBgColor = (score) => {
        if (score >= 80) return 'bg-green-100';
        if (score >= 50) return 'bg-yellow-100';
        return 'bg-red-100';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={24} className="text-indigo-600" />
                        </button>
                        <h2 className="text-3xl font-bold text-indigo-900">Grammar & Tone Checker</h2>
                    </div>
                </div>

                {/* File Upload Section */}
                <div className="bg-white p-6 rounded-2xl shadow-lg mb-6 border-2 border-indigo-100">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800 flex items-center gap-2">
                        <Upload size={20} />
                        Upload Document
                    </h3>
                    <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-indigo-300 border-dashed rounded-xl cursor-pointer bg-indigo-50 hover:bg-indigo-100 transition-all">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FileText size={32} className="text-indigo-500 mb-2" />
                                <p className="mb-2 text-sm text-gray-600">
                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-gray-500">PDF, DOCX, or TXT (MAX. 10MB)</p>
                                {uploadedFile && (
                                    <p className="mt-2 text-sm text-indigo-600 font-medium">
                                        📄 {uploadedFile.name}
                                    </p>
                                )}
                            </div>
                            <input
                                type="file"
                                className="hidden"
                                accept=".pdf,.docx,.txt"
                                onChange={handleFileUpload}
                            />
                        </label>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Input Section */}
                    <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-indigo-100">
                        <h3 className="text-lg font-semibold mb-3 text-gray-800">Original Text</h3>
                        <textarea
                            className="w-full h-80 p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm"
                            placeholder="Type or paste your text here, or upload a file above..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />
                        <button
                            onClick={handleCheck}
                            disabled={loading || !text}
                            className={`mt-4 w-full py-3 px-4 rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2 ${loading || !text
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-xl'
                                }`}
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <FileText size={20} />
                                    Check Text
                                </>
                            )}
                        </button>
                    </div>

                    {/* Output Section */}
                    <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-indigo-100 flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-800">Analysis Results</h3>
                            {result && (
                                <div className={`px-4 py-2 rounded-full ${getScoreBgColor(result.quality_score)}`}>
                                    <span className={`text-2xl font-bold ${getScoreColor(result.quality_score)}`}>
                                        {result.quality_score}%
                                    </span>
                                </div>
                            )}
                        </div>

                        {result ? (
                            <>
                                <div className="flex-grow p-4 bg-gray-50 rounded-xl border-2 border-gray-200 overflow-auto h-64 mb-4">
                                    <p className="whitespace-pre-wrap font-mono text-sm text-gray-800">
                                        {result.corrected_text}
                                    </p>
                                </div>

                                {/* Statistics Section */}
                                {result.issues.length > 0 && (
                                    <div className="mb-4 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
                                        <h4 className="text-sm font-bold text-gray-800 mb-3">Analysis Statistics</h4>
                                        <div className="grid grid-cols-2 gap-3">
                                            {(() => {
                                                const totalIssues = result.issues.length;
                                                const issueTypes = {};
                                                result.issues.forEach(issue => {
                                                    issueTypes[issue.type] = (issueTypes[issue.type] || 0) + 1;
                                                });

                                                return Object.entries(issueTypes).map(([type, count]) => {
                                                    const percentage = ((count / totalIssues) * 100).toFixed(1);
                                                    return (
                                                        <div key={type} className="bg-white p-2 rounded-lg border border-gray-200">
                                                            <div className="flex justify-between items-center mb-1">
                                                                <span className="text-xs font-semibold text-gray-600 uppercase">{type}</span>
                                                                <span className="text-xs font-bold text-indigo-600">{percentage}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                                <div
                                                                    className="bg-indigo-600 h-2 rounded-full transition-all"
                                                                    style={{ width: `${percentage}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs text-gray-500">{count} issue{count !== 1 ? 's' : ''}</span>
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                    </div>
                                )}

                                {/* Issues Summary */}
                                {result.issues.length > 0 && (
                                    <div className="mb-4 max-h-40 overflow-y-auto">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                                            Detected Issues ({result.issues.length}):
                                        </h4>
                                        <div className="space-y-2">
                                            {result.issues.slice(0, 5).map((issue, idx) => (
                                                <div
                                                    key={idx}
                                                    className="text-xs p-2 bg-amber-50 rounded-lg border border-amber-200"
                                                >
                                                    <span className="font-bold text-amber-700">[{issue.type}]</span>{' '}
                                                    <span className="text-gray-700">{issue.description}</span>
                                                </div>
                                            ))}
                                            {result.issues.length > 5 && (
                                                <p className="text-xs text-gray-500 italic">
                                                    +{result.issues.length - 5} more issues
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Export Actions */}
                                <div className="mt-auto pt-4 border-t-2 border-gray-100 flex gap-3">
                                    <button
                                        onClick={handleExportWhatsApp}
                                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                    >
                                        <Share2 size={18} />
                                        WhatsApp
                                    </button>
                                    <button
                                        onClick={handleCopyToClipboard}
                                        className="flex-1 bg-gray-700 hover:bg-gray-800 text-white py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                    >
                                        <Copy size={18} />
                                        Copy
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex-grow flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 h-80">
                                <FileText size={64} className="mb-4 opacity-50" />
                                <p className="text-lg font-medium">Analysis results will appear here</p>
                                <p className="text-sm mt-2">Upload a file or type text to get started</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GrammarChecker;
