
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { generateVideo, fileToBase64 } from '../services/geminiService';
import { Spinner } from './ui/Spinner';
import type { AspectRatio } from '../types';

const loadingMessages = [
    "Warming up the digital director's chair...",
    "Choreographing pixels into motion...",
    "Rendering your cinematic masterpiece...",
    "This can take a few minutes, good things come to those who wait!",
    "Finalizing the special effects...",
    "Adjusting the lighting and composition...",
];

const MediaPlaceholder: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="w-full aspect-video bg-gray-800 border-2 border-dashed border-gray-600 rounded-xl flex flex-col justify-center items-center text-gray-500 p-4">
        {children}
    </div>
);

export const VideoGenerator: React.FC = () => {
    const [isKeySelected, setIsKeySelected] = useState(false);
    const [initialCheckDone, setInitialCheckDone] = useState(false);
    
    const [startImage, setStartImage] = useState<{ file: File; url: string; base64: string } | null>(null);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [error, setError] = useState<string | null>(null);

    const messageIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        const checkApiKey = async () => {
            if (window.aistudio) {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                setIsKeySelected(hasKey);
            }
            setInitialCheckDone(true);
        };
        checkApiKey();
    }, []);

    useEffect(() => {
        if (isLoading) {
            messageIntervalRef.current = window.setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 3000);
        } else if (messageIntervalRef.current) {
            clearInterval(messageIntervalRef.current);
            messageIntervalRef.current = null;
        }

        return () => {
            if (messageIntervalRef.current) {
                clearInterval(messageIntervalRef.current);
            }
        };
    }, [isLoading]);

    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Optimistically assume key selection was successful
            setIsKeySelected(true);
        }
    };
    
    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setError(null);
            setGeneratedVideo(null);
            const url = URL.createObjectURL(file);
            const base64 = await fileToBase64(file);
            setStartImage({ file, url, base64 });
        }
    }, []);

    const handleSubmit = async () => {
        if (!startImage || !prompt) {
            setError("Please upload a starting image and provide a prompt.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedVideo(null);
        setLoadingMessage(loadingMessages[0]);

        try {
            const resultUrl = await generateVideo(startImage.base64, startImage.file.type, prompt, aspectRatio);
            setGeneratedVideo(resultUrl);
        } catch (e: any) {
            let errorMessage = e.message || "An unexpected error occurred.";
            if (errorMessage.includes("Requested entity was not found.")) {
                errorMessage = "API Key not found or invalid. Please select a valid API Key and try again.";
                setIsKeySelected(false);
            }
            setError(errorMessage);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!initialCheckDone) {
        return <div className="text-center p-10"><Spinner /></div>;
    }
    
    if (!isKeySelected) {
        return (
             <div className="max-w-2xl mx-auto text-center p-8 bg-gray-800/50 rounded-2xl shadow-xl">
                <h2 className="text-2xl font-bold mb-4 text-indigo-300">API Key Required for Video Generation</h2>
                <p className="mb-6 text-gray-300">The Veo video generation model requires you to select your own API key. This is a one-time step.</p>
                <button 
                    onClick={handleSelectKey}
                    className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-colors"
                >
                    Select API Key
                </button>
                 <p className="mt-4 text-sm text-gray-500">
                    For more information on billing, please visit the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-indigo-400">official documentation</a>.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="p-6 bg-gray-800/50 rounded-2xl shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                        <h3 className="text-xl font-semibold mb-3 text-indigo-300">1. Upload Starting Image</h3>
                        {startImage ? (
                            <img src={startImage.url} alt="Starting frame" className="w-full aspect-video object-contain rounded-xl bg-gray-800" />
                        ) : (
                             <MediaPlaceholder><span className="text-lg font-medium">Upload an image</span></MediaPlaceholder>
                        )}
                         <label className="block w-full text-center mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg cursor-pointer transition">
                            {startImage ? 'Change Image' : 'Select Image'}
                            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                        </label>
                    </div>
                     <div>
                        <h3 className="text-xl font-semibold mb-3 text-pink-300">Result</h3>
                        {isLoading ? (
                            <MediaPlaceholder>
                                <div className="text-center space-y-3">
                                    <Spinner />
                                    <p className="text-lg font-medium text-gray-400">{loadingMessage}</p>
                                </div>
                            </MediaPlaceholder>
                        ) : generatedVideo ? (
                            <video src={generatedVideo} controls autoPlay loop className="w-full aspect-video rounded-xl bg-gray-800" />
                        ) : (
                             <MediaPlaceholder><span className="text-lg font-medium">Video Appears Here</span></MediaPlaceholder>
                        )}
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                         <label htmlFor="prompt-video" className="block text-xl font-semibold mb-3 text-teal-300">2. Describe Your Video</label>
                         <textarea
                            id="prompt-video"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'A cinematic shot of this car driving through a neon city at night'"
                            className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:opacity-50"
                            rows={4}
                            disabled={isLoading}
                        />
                     </div>
                     <div>
                        <h3 className="block text-xl font-semibold mb-3 text-teal-300">3. Select Aspect Ratio</h3>
                        <div className="flex space-x-4">
                            {(['16:9', '9:16'] as AspectRatio[]).map(ratio => (
                                <button
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    disabled={isLoading}
                                    className={`px-5 py-2 rounded-lg font-semibold transition-all w-full ${aspectRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                                >
                                    {ratio} ({ratio === '16:9' ? 'Landscape' : 'Portrait'})
                                </button>
                            ))}
                        </div>
                     </div>
                </div>
                
                {error && <div className="mt-4 p-3 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">{error}</div>}

                <div className="mt-6 text-center">
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !startImage || !prompt}
                        className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg rounded-full hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-lg"
                    >
                        {isLoading ? 'Generating Video...' : 'Generate Video'}
                    </button>
                </div>
            </div>
        </div>
    );
};
