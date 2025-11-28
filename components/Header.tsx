import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b py-6">
      <div className="container mx-auto px-4 max-w-5xl text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
          Thumbnail Analyzer
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Upload your YouTube thumbnail to analyze brightness, contrast, readability, and clickability.
        </p>
      </div>
    </header>
  );
};

export default Header;