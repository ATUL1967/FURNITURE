
import React, { useState, useCallback } from 'react';
import { editImage, fileToBase64 } from '../services/geminiService';
import { Spinner } from './ui/Spinner';

const ImagePlaceholder: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
    <div className="w-full h-80 bg-gray-800 border-2 border-dashed border-gray-600 rounded-xl flex flex-col justify-center items-center text-gray-500">
        {children || <span className="text-lg font-medium">{title}</span>}
    </div>
);

export const ImageEditor: React.FC = () => {
    const [originalImage, setOriginalImage] = useState<{ file: File; url: string; base64: string } | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setError(null);
            setEditedImage(null);
            const url = URL.createObjectURL(file);
            const base64 = await fileToBase64(file);
            setOriginalImage({ file, url, base64 });
        }
    }, []);

    const handleSubmit = async () => {
        if (!originalImage || !prompt) {
            setError("Please upload an image and provide an editing prompt.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setEditedImage(null);

        try {
            const resultUrl = await editImage(originalImage.base64, originalImage.file.type, prompt);
            setEditedImage(resultUrl);
        } catch (e: any) {
            setError(e.message || "An unexpected error occurred.");
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = useCallback(() => {
        if (!editedImage) return;
        const link = document.createElement('a');
        link.href = editedImage;
        link.download = 'edited-image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [editedImage]);

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="p-6 bg-gray-800/50 rounded-2xl shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-indigo-300">1. Upload Original Image</h3>
                        {originalImage ? (
                            <img src={originalImage.url} alt="Original" className="w-full h-80 object-contain rounded-xl bg-gray-800" />
                        ) : (
                             <ImagePlaceholder title="Original Image" />
                        )}
                         <label className="block w-full text-center mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg cursor-pointer transition">
                            {originalImage ? 'Change Image' : 'Select Image'}
                            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                        </label>
                    </div>
                     <div>
                        <h3 className="text-xl font-semibold mb-3 text-pink-300">2. Edited Result</h3>
                        {isLoading ? (
                            <ImagePlaceholder title="Generating...">
                                <Spinner />
                            </ImagePlaceholder>
                        ) : editedImage ? (
                            <div className="space-y-4">
                                <img src={editedImage} alt="Edited" className="w-full h-80 object-contain rounded-xl bg-gray-800" />
                                <button
                                    onClick={handleDownload}
                                    className="w-full px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg cursor-pointer transition"
                                >
                                    Save Image
                                </button>
                            </div>
                        ) : (
                             <ImagePlaceholder title="Edited Image Appears Here" />
                        )}
                    </div>
                </div>

                <div className="mt-8">
                     <label htmlFor="prompt" className="block text-xl font-semibold mb-3 text-teal-300">3. Describe Your Edit</label>
                     <textarea
                        id="prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., 'Add a retro filter' or 'Remove the person in the background'"
                        className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:opacity-50"
                        rows={3}
                        disabled={isLoading}
                    />
                </div>
                
                {error && <div className="mt-4 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">{error}</div>}

                <div className="mt-6 text-center">
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !originalImage || !prompt}
                        className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg rounded-full hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-lg"
                    >
                        {isLoading ? 'Generating...' : 'Generate Edit'}
                    </button>
                </div>
            </div>
        </div>
    );
};
