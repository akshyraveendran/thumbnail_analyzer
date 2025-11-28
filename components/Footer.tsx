import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="p-4 border-t mt-auto text-center text-sm text-gray-500">
      &copy; {new Date().getFullYear()} Thumbnail Analyzer. All rights reserved.
    </footer>
  );
};

export default Footer;