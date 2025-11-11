import { GoogleGenAI, Modality } from "@google/genai";
import type { AspectRatio } from '../types';

// Fix: Define AIStudio interface in global scope to resolve declaration conflicts.
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        // Fix: Made 'aistudio' optional to resolve declaration conflict. This happens when another part of the codebase declares the same property with a different modifier (e.g., as optional).
        aistudio?: AIStudio;
    }
}


/**
 * Converts a File object to a base64 encoded string.
 * @param file The file to convert.
 * @returns A promise that resolves with the base64 string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // Remove the data URI prefix (e.g., "data:image/png;base64,")
            resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
    });
};

/**
 * Edits an image using a text prompt with Gemini.
 * @param base64Image The base64 encoded image data.
 * @param mimeType The MIME type of the image.
 * @param prompt The text prompt describing the edits.
 * @returns A promise that resolves with a data URL of the edited image.
 */
export const editImage = async (
    base64Image: string,
    mimeType: string,
    prompt: string
): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: mimeType,
                    },
                },
                {
                    text: prompt,
                },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });
    
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }

    throw new Error("No image was generated. Please try a different prompt.");
};

/**
 * Generates a video from an image and a text prompt using Veo.
 * @param base64Image The base64 encoded starting image.
 * @param mimeType The MIME type of the image.
 * @param prompt The text prompt for the video.
 * @param aspectRatio The desired aspect ratio of the video.
 * @returns A promise that resolves with an object URL for the generated video.
 */
export const generateVideo = async (
    base64Image: string,
    mimeType: string,
    prompt: string,
    aspectRatio: AspectRatio
): Promise<string> => {
     if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set. Please select one.");
    }
    // Create new instance to ensure latest key is used.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        image: {
            imageBytes: base64Image,
            mimeType: mimeType,
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio,
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation failed. No download link found.");
    }

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
        throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);
};