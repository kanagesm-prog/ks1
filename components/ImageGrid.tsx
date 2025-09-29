import React from 'react';

interface ImageGridProps {
  images: string[];
  onImageClick: (imageUrl: string) => void;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, onImageClick }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {images.map((image, index) => (
        <div
          key={index}
          className="aspect-w-3 aspect-h-4 bg-gray-800 rounded-lg overflow-hidden cursor-pointer group transition-transform duration-300 hover:scale-105"
          onClick={() => onImageClick(image)}
        >
          <img
            src={image}
            alt={`Generated poster ${index + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-80"
          />
           <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-all duration-300">
             <p className="text-white text-lg font-bold opacity-0 group-hover:opacity-100">View</p>
           </div>
        </div>
      ))}
    </div>
  );
};

export default ImageGrid;
