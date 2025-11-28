import React, { useState } from 'react';

interface UploadSectionProps {
  onFileSelect: (file: File) => void;
  onError: (msg: string) => void;
  error: string | null;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onFileSelect, onError, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelect = (file: File) => {
    if (file.type === 'image/jpeg' || file.type === 'image/png') {
      onFileSelect(file);
    } else {
      onError('Please upload a valid JPG or PNG image.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      validateAndSelect(event.target.files[0]);
    }
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ease-in-out group
        ${error 
          ? 'border-red-300 bg-red-50 hover:bg-red-50' 
          : isDragging 
            ? 'border-blue-500 bg-blue-50 scale-[1.01]' 
            : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <label htmlFor="thumbnail-upload" className="cursor-pointer block w-full h-full relative z-10">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className={`p-4 rounded-full transition-colors ${error ? 'bg-red-100 text-red-500' : 'bg-blue-100 text-blue-600'}`}>
            {error ? (
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            )}
          </div>
          <div>
            <span className={`text-xl font-semibold ${error ? 'text-red-600' : 'text-gray-900'}`}>
              {error ? 'Invalid file type' : 'Drag & drop your thumbnail here'}
            </span>
            <p className={`${error ? 'text-red-500' : 'text-gray-500'} mt-1`}>
              {error || 'or click to browse files'}
            </p>
          </div>
          <div className={`text-xs uppercase tracking-wide font-medium ${error ? 'text-red-400' : 'text-gray-400'}`}>
            Supports JPG, PNG
          </div>
        </div>
      </label>
      <input
        type="file"
        id="thumbnail-upload"
        accept="image/png, image/jpeg"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default UploadSection;