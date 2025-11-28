
import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import UploadSection from './components/UploadSection';
import ThumbnailPreview from './components/ThumbnailPreview';
import AnalysisResult from './components/AnalysisResult';
import { ThumbnailStats } from './types';
import { analyzeImage } from './utils/imageAnalysis';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [stats, setStats] = useState<ThumbnailStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      setError('Please upload a valid JPG or PNG image.');
      return;
    }

    // Clear previous error and stats
    setError(null);
    setStats(null);
    
    // Set file and preview
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleUploadError = (msg: string) => {
    setError(msg);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setStats(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !previewUrl) return;
    
    setIsAnalyzing(true);
    try {
      // Run analysis
      const results = await analyzeImage(previewUrl);
      
      setStats({
        brightnessScore: results.brightness,
        contrastScore: results.contrast,
        readabilityScore: results.readability,
        clickabilityScore: results.clickability,
        colorPopScore: results.colorPop,
      });
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        
        {/* Upload Section - Always visible at top for easy re-upload */}
        <section className="mb-12">
          <UploadSection 
            onFileSelect={handleFileSelect} 
            onError={handleUploadError}
            error={error}
          />
        </section>

        {/* Content Area */}
        {previewUrl ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Preview */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 sticky top-8">
                 <ThumbnailPreview 
                   previewUrl={previewUrl} 
                   onRemove={handleRemoveImage}
                 />
                 <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className={`w-full mt-6 font-bold py-3 px-4 rounded-lg transition-all shadow-md 
                    ${isAnalyzing 
                      ? 'bg-blue-400 cursor-wait' 
                      : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg text-white'}`}
                 >
                  {isAnalyzing ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </span>
                  ) : "Analyze Thumbnail"}
                 </button>
              </div>
            </div>

            {/* Right Column: Results */}
            <div className="lg:col-span-7">
               <AnalysisResult stats={stats} />
            </div>
          </div>
        ) : (
          /* Empty State Placeholder */
          <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
            <div className="text-gray-400 mb-2">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-500">Analysis Results</h3>
            <p className="text-gray-400 mt-1">Upload an image to see readability, contrast, and brightness scores.</p>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default App;