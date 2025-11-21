import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, File, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';

const UploadScreen = ({ onUploadComplete }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleUpload(files[0]);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files.length > 0) {
            handleUpload(e.target.files[0]);
        }
    };

    const handleUpload = async (file) => {
        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Assuming backend is running on localhost:8000
            const response = await axios.post('http://localhost:8000/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            onUploadComplete(response.data);
        } catch (err) {
            console.error(err);
            setError("Failed to upload file. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-10 rounded-2xl shadow-xl max-w-xl w-full text-center"
            >
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Upload Data</h2>
                <p className="text-gray-500 mb-8">Supported formats: CSV, PDF, DOCX, TXT</p>

                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-3 border-dashed rounded-xl p-12 transition-all ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
                        }`}
                >
                    <div className="flex flex-col items-center gap-4">
                        <div className={`p-4 rounded-full ${uploading ? 'bg-indigo-100 animate-pulse' : 'bg-gray-100'}`}>
                            <UploadCloud size={48} className={uploading ? 'text-indigo-600' : 'text-gray-400'} />
                        </div>

                        {uploading ? (
                            <div className="text-indigo-600 font-medium">Processing file...</div>
                        ) : (
                            <>
                                <p className="text-lg text-gray-600">
                                    Drag & drop your file here, or <span className="text-indigo-600 font-bold cursor-pointer" onClick={() => document.getElementById('fileInput').click()}>browse</span>
                                </p>
                                <input
                                    type="file"
                                    id="fileInput"
                                    className="hidden"
                                    accept=".csv,.pdf,.doc,.docx,.txt"
                                    onChange={handleFileInput}
                                />
                            </>
                        )}
                    </div>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 text-sm"
                    >
                        <AlertCircle size={18} />
                        {error}
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default UploadScreen;
