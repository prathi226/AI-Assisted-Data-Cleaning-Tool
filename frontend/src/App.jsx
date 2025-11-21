import React, { useState } from 'react';
import './App.css';
import WelcomeScreen from './components/WelcomeScreen';
import Dashboard from './components/Dashboard';
import GrammarChecker from './components/GrammarChecker';

function App() {
  const [currentView, setCurrentView] = useState('welcome'); // 'welcome', 'cleaning', 'grammar'
  const [uploadedData, setUploadedData] = useState(null);

  const handleSelectMode = (mode) => {
    setCurrentView(mode);
  };

  const handleBackToWelcome = () => {
    setCurrentView('welcome');
    setUploadedData(null);
  };

  return (
    <div className="min-h-screen">
      {currentView === 'welcome' && (
        <WelcomeScreen onSelectMode={handleSelectMode} />
      )}

      {currentView === 'cleaning' && (
        <DataCleaningView onBack={handleBackToWelcome} onDataUploaded={setUploadedData} uploadedData={uploadedData} />
      )}

      {currentView === 'grammar' && (
        <GrammarChecker onBack={handleBackToWelcome} />
      )}
    </div>
  );
}

// Data Cleaning View Component
function DataCleaningView({ onBack, onDataUploaded, uploadedData }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [fullData, setFullData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (event) => {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', uploadedFile);

    try {
      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setPreview(data.preview);
      setFullData(data.full_data);
      onDataUploaded({ full_data: data.full_data, filename: uploadedFile.name });
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file');
    } finally {
      setLoading(false);
    }
  };

  if (uploadedData) {
    return <Dashboard initialData={uploadedData} filename={uploadedData.filename} onBack={onBack} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-3xl font-bold text-indigo-900">Data Cleaning</h2>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-indigo-100">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Upload CSV File</h3>
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-indigo-300 border-dashed rounded-xl cursor-pointer bg-indigo-50 hover:bg-indigo-100 transition-all">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-16 h-16 mb-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 text-lg text-gray-600">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-sm text-gray-500">CSV files only</p>
                {file && (
                  <p className="mt-3 text-sm text-indigo-600 font-medium">
                    📄 {file.name}
                  </p>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                accept=".csv"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {loading && (
            <div className="mt-6 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-600">Processing file...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
