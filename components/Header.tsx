import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10 border-b border-gray-800">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
          AI Social Poster Generator
        </h1>
        <p className="mt-2 text-gray-400">Create stunning poster variations in seconds</p>
      </div>
    </header>
  );
};

export default Header;
