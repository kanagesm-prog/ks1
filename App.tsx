import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import Header from './components/Header';
import ImageGrid from './components/ImageGrid';
import ImageModal from './components/ImageModal';
import Loader from './components/Loader';
import { UploadIcon } from './components/icons/UploadIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

type Orientation = 'portrait' | 'landscape';
interface UploadedFile {
  base64: string;
  mimeType: string;
}

const App: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setUploadedFile({
          base64: base64String,
          mimeType: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const generatePosters = useCallback(async () => {
    if (!uploadedFile || !prompt) {
      setError('Please upload an image and provide a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const fullPrompt = `Create a ${orientation} social media poster. ${prompt}`;
      
      const generationPromises: Promise<GenerateContentResponse>[] = [];
      const numberOfVariants = 12;

      for (let i = 0; i < numberOfVariants; i++) {
        generationPromises.push(
          ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
              parts: [
                {
                  inlineData: {
                    data: uploadedFile.base64,
                    mimeType: uploadedFile.mimeType,
                  },
                },
                { text: fullPrompt },
              ],
            },
            config: {
              responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
          })
        );
      }

      const responses = await Promise.all(generationPromises);
      const images: string[] = [];

      responses.forEach(response => {
        response.candidates?.[0]?.content?.parts.forEach(part => {
          if (part.inlineData) {
            const base64Image = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            images.push(`data:${mimeType};base64,${base64Image}`);
          }
        });
      });

      if(images.length === 0) {
        setError("The model did not return any images. Please try a different prompt.");
      } else {
        setGeneratedImages(images);
      }

    } catch (err) {
      console.error(err);
      setError('Failed to generate images. Please check your API key and prompt.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedFile, prompt, orientation]);

  const isGenerateDisabled = !uploadedFile || !prompt || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow">
        <div className="max-w-4xl mx-auto bg-gray-800/50 rounded-2xl shadow-lg p-6 md:p-8 space-y-8 backdrop-blur-sm border border-gray-700/50">
          
          {/* Step 1: Upload Image */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-cyan-400">Step 1: Upload Your Product Image</h2>
            <div className="flex items-center justify-center w-full">
              <label htmlFor="dropzone-file" className={`flex flex-col items-center justify-center w-full h-64 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700 transition-colors ${uploadedFile ? 'p-2' : ''}`}>
                {uploadedFile ? (
                  <img src={`data:${uploadedFile.mimeType};base64,${uploadedFile.base64}`} alt="Uploaded preview" className="max-h-full max-w-full object-contain rounded-md" />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadIcon />
                    <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-gray-500">PNG, JPG, WEBP (MAX. 800x400px)</p>
                  </div>
                )}
                <input id="dropzone-file" type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
              </label>
            </div>
          </div>
          
          {/* Step 2: Describe Your Poster */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-cyan-400">Step 2: Describe Your Poster</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'A vibrant and energetic poster for a new line of sneakers, with a futuristic city background and neon glows.'"
              className="w-full p-4 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all text-gray-200 placeholder-gray-400"
              rows={4}
            />
          </div>

          {/* Step 3: Choose Orientation */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-cyan-400">Step 3: Choose Orientation</h2>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setOrientation('portrait')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${orientation === 'portrait' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                Portrait
              </button>
              <button
                onClick={() => setOrientation('landscape')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${orientation === 'landscape' ? 'bg-cyan-500 text-white shadow-lg' : 'bg-gray-700 hover:bg-gray-600'}`}
              >
                Landscape
              </button>
            </div>
          </div>

          {/* Step 4: Generate */}
          <div>
            <button
              onClick={generatePosters}
              disabled={isGenerateDisabled}
              className="w-full flex items-center justify-center gap-3 text-lg font-bold py-4 px-6 rounded-lg transition-all duration-300 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg disabled:shadow-none"
            >
              <SparklesIcon />
              {isLoading ? 'Generating Variants...' : 'Generate Posters'}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>
        </div>

        {/* Results */}
        <div className="mt-12">
          {isLoading && <Loader />}
          {!isLoading && generatedImages.length > 0 && (
            <>
              <h2 className="text-3xl font-bold text-center mb-8 text-cyan-300">Your Generated Posters</h2>
              <ImageGrid images={generatedImages} onImageClick={setSelectedImage} />
            </>
          )}
           {!isLoading && generatedImages.length === 0 && !error && (
             <div className="text-center text-gray-500 py-16">
                <h3 className="text-2xl font-semibold">Your posters will appear here.</h3>
                <p className="mt-2">Follow the steps above to get started.</p>
             </div>
           )}
        </div>
      </main>
      
      <footer className="py-4 text-center text-gray-500 text-sm">
        <p>Powered by Kenny Star 1.0</p>
      </footer>

      {selectedImage && (
        <ImageModal
          imageUrl={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </div>
  );
};

export default App;
