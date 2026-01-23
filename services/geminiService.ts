
import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { AspectRatio } from '../types';

declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        aistudio?: AIStudio;
    }
}

/**
 * Converts a File object to a base64 encoded string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
    });
};

/**
 * Generates an image from a text prompt using Gemini.
 */
export const generateImage = async (prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [{ text: `Professional furniture photography, high-end interior design style, 8k resolution, cinematic lighting: ${prompt}` }],
        },
        config: {
            imageConfig: {
                aspectRatio: "16:9",
            }
        }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }

    throw new Error("Failed to generate illustration.");
};

/**
 * Edits an image using a text prompt with Gemini.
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
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }

    throw new Error("No image was generated. Please try a different prompt.");
};

/**
 * Generates a video from an image and a text prompt using Veo.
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

export interface BlogSection {
    heading: string;
    body: string;
    imagePrompt?: string;
}

export interface BlogPostResponse {
    sections: BlogSection[];
    conclusion: string;
}

/**
 * Generates full blog post content as structured sections with image prompts.
 */
export const generateBlogPostContent = async (title: string, excerpt: string): Promise<BlogPostResponse> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Write a professional, detailed, and engaging blog article for a furniture website.
        Title: "${title}"
        Background: "${excerpt}"
        
        Requirements:
        1. Break the content into 3 distinct sections.
        2. For each section, provide a heading and a detailed body paragraph.
        3. For the first and third sections, provide a descriptive AI image generation prompt that specifically illustrates the topic of that section.
        4. Provide a final conclusion.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    sections: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                heading: { type: Type.STRING },
                                body: { type: Type.STRING },
                                imagePrompt: { type: Type.STRING, description: "Only provide for sections 1 and 3. Describe a high-quality interior design scene." }
                            },
                            required: ["heading", "body"]
                        }
                    },
                    conclusion: { type: Type.STRING }
                },
                required: ["sections", "conclusion"]
            }
        }
    });

    return JSON.parse(response.text);
};
