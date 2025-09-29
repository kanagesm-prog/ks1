import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloseIcon } from './icons/CloseIcon';

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-2xl p-4 max-w-4xl max-h-[90vh] w-full relative" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-4 -right-4 bg-gray-700 text-white rounded-full p-2 hover:bg-red-500 transition-colors z-10"
          aria-label="Close"
        >
          <CloseIcon />
        </button>
        <div className="flex justify-center items-center h-full max-h-[calc(90vh-100px)]">
            <img src={imageUrl} alt="Enlarged poster" className="max-w-full max-h-full object-contain rounded-md" />
        </div>
        <div className="mt-4 text-center">
            <a
                href={imageUrl}
                download={`poster-${Date.now()}.png`}
                className="inline-flex items-center gap-2 bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-cyan-600 transition-colors"
            >
                <DownloadIcon />
                Download High Resolution
            </a>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
