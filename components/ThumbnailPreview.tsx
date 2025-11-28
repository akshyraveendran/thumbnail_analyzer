import React from 'react';

interface ThumbnailPreviewProps {
  previewUrl: string | null;
  onRemove: () => void;
}

const ThumbnailPreview: React.FC<ThumbnailPreviewProps> = ({ previewUrl, onRemove }) => {
  if (!previewUrl) {
    return null;
  }

  return (
    <div className="w-full relative group">
      <div className="flex justify-between items-end mb-3">
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Preview</h2>
        <button 
          onClick={onRemove}
          className="text-xs text-red-500 hover:text-red-700 font-medium underline decoration-red-200 hover:decoration-red-500 transition-colors"
        >
          Remove Image
        </button>
      </div>
      
      <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative">
        <img
          src={previewUrl}
          alt="Thumbnail Preview"
          className="w-full h-full object-contain"
        />
        
        {/* Overlay Remove Button for quick access */}
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 bg-black/50 hover:bg-red-600 text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Remove image"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ThumbnailPreview;