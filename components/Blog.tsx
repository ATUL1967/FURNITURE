
import React, { useState, useCallback } from 'react';
import { generateBlogPostContent } from '../services/geminiService';
import { Spinner } from './ui/Spinner';

// Mock data for blog posts
const blogPosts = [
    {
        id: 1,
        title: 'Choosing the Right Wood Type For Your Furniture',
        excerpt: 'From the classic appeal of oak to the modern elegance of walnut, the type of wood you choose has a profound impact on your furniture\'s look, feel, and longevity. This guide will help you decide.',
        imageUrl: 'https://picsum.photos/seed/wood/800/500',
        author: 'Jane Doe',
        date: 'October 26, 2023',
    },
    {
        id: 2,
        title: '5 Essential Tips for Small Space Furniture',
        excerpt: 'Living in a small space doesn\'t mean you have to compromise on style. Discover our top 5 tips for choosing furniture that is both beautiful and functional for compact living.',
        imageUrl: 'https://picsum.photos/seed/smallspace/800/500',
        author: 'John Smith',
        date: 'October 22, 2023',
    },
    {
        id: 3,
        title: 'The Art of Minimalism in Home Decor',
        excerpt: 'Minimalism is more than just an aesthetic; it\'s a philosophy. Learn how to create a serene and clutter-free home by selecting simple, high-quality furniture pieces that speak volumes.',
        imageUrl: 'https://picsum.photos/seed/minimalism/800/500',
        author: 'Emily White',
        date: 'October 18, 2023',
    },
    {
        id: 4,
        title: 'Sustainable Furniture: A Choice for a Better Planet',
        excerpt: 'Eco-friendly is the new luxury. Explore the world of sustainable furniture, from reclaimed materials to responsible manufacturing processes, and make a choice that\'s good for you and the Earth.',
        imageUrl: 'https://picsum.photos/seed/sustainable/800/500',
        author: 'Michael Green',
        date: 'October 15, 2023',
    },
];

interface BlogCardProps {
    post: typeof blogPosts[0];
    onClick: () => void;
}

const BlogCard: React.FC<BlogCardProps> = ({ post, onClick }) => {
    return (
        <div 
            onClick={onClick}
            className="group bg-gray-800/50 rounded-2xl overflow-hidden shadow-xl transition-all duration-300 hover:transform hover:-translate-y-2 cursor-pointer border border-gray-700/50 hover:border-indigo-500/50"
        >
            <div className="relative overflow-hidden h-56">
                <img 
                    src={post.imageUrl} 
                    alt={post.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <span className="text-white font-semibold">Read Full Article →</span>
                </div>
            </div>
            <div className="p-6">
                <h3 className="text-xl font-bold mb-2 text-indigo-300 group-hover:text-indigo-400 transition-colors">{post.title}</h3>
                <p className="text-gray-400 mb-4 line-clamp-3">{post.excerpt}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-300 font-bold">
                            {post.author[0]}
                        </div>
                        <span>{post.author}</span>
                    </div>
                    <span>{post.date}</span>
                </div>
            </div>
        </div>
    );
};

export const Blog: React.FC = () => {
    const [selectedPost, setSelectedPost] = useState<typeof blogPosts[0] | null>(null);
    const [generatedContent, setGeneratedContent] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showPromoDetails, setShowPromoDetails] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePostClick = async (post: typeof blogPosts[0]) => {
        setSelectedPost(post);
        setIsGenerating(true);
        setError(null);
        setGeneratedContent(null);
        
        try {
            const content = await generateBlogPostContent(post.title, post.excerpt);
            setGeneratedContent(content);
        } catch (err: any) {
            setError("Failed to load full article. Please check your connection.");
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleBack = () => {
        setSelectedPost(null);
        setGeneratedContent(null);
    };

    if (selectedPost) {
        return (
            <div className="max-w-4xl mx-auto animate-fadeIn">
                <button 
                    onClick={handleBack}
                    className="mb-6 flex items-center space-x-2 text-indigo-400 hover:text-indigo-300 transition-colors font-semibold"
                >
                    <span>← Back to Blog</span>
                </button>
                
                <div className="bg-gray-800/40 rounded-3xl overflow-hidden border border-gray-700 shadow-2xl">
                    <img 
                        src={selectedPost.imageUrl} 
                        alt={selectedPost.title} 
                        className="w-full h-80 object-cover" 
                    />
                    <div className="p-8 md:p-12">
                        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                            {selectedPost.title}
                        </h2>
                        
                        <div className="flex items-center space-x-4 mb-10 text-gray-400">
                            <div className="flex items-center space-x-2">
                                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                                    {selectedPost.author[0]}
                                </div>
                                <span>{selectedPost.author}</span>
                            </div>
                            <span>•</span>
                            <span>{selectedPost.date}</span>
                            <span>•</span>
                            <span className="bg-indigo-900/30 text-indigo-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                Featured
                            </span>
                        </div>

                        {isGenerating ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                <Spinner />
                                <p className="text-indigo-300 font-medium animate-pulse">Gemini is drafting a detailed article for you...</p>
                            </div>
                        ) : error ? (
                            <div className="p-6 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-center">
                                {error}
                                <button onClick={() => handlePostClick(selectedPost)} className="block mx-auto mt-4 text-white underline">Try Again</button>
                            </div>
                        ) : (
                            <div className="prose prose-invert prose-indigo max-w-none">
                                <div className="text-gray-300 leading-relaxed space-y-6 whitespace-pre-wrap text-lg">
                                    {generatedContent}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-100">From Our Design Lab</h2>
                <p className="text-lg text-gray-400 mt-2">Expert tips, design trends, and woodworking wisdom.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {blogPosts.map(post => (
                    <BlogCard 
                        key={post.id} 
                        post={post} 
                        onClick={() => handlePostClick(post)} 
                    />
                ))}
            </div>

            <div className="mt-20">
                 <div 
                    onClick={() => setShowPromoDetails(true)}
                    className="relative group bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-700 p-10 rounded-[2rem] text-center shadow-2xl cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-indigo-500/20 hover:scale-[1.01]"
                >
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
                    <div className="relative z-10">
                        <span className="inline-block px-4 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-widest mb-6">Limited Offer</span>
                        <h3 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-lg">Discover 16,000 Woodworking Plans!</h3>
                        <p className="text-indigo-100 mb-8 text-xl max-w-2xl mx-auto leading-relaxed">
                            Stop wasting time with incomplete instructions. Get instant access to the world's largest collection of furniture blueprints.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                             <button
                                className="px-10 py-4 bg-white text-indigo-700 font-bold text-xl rounded-full hover:bg-gray-100 transform transition-all duration-300 hover:scale-105 shadow-xl"
                            >
                                View Details & Plans
                            </button>
                            <span className="text-white/60 text-sm italic">Click to learn why 50,000+ builders trust this.</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Promo Details Modal */}
            {showPromoDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/90 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-gray-800 border border-gray-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-6">
                                <h4 className="text-3xl font-bold text-white">Woodworking Made Simple</h4>
                                <button 
                                    onClick={() => setShowPromoDetails(false)}
                                    className="text-gray-500 hover:text-white transition-colors"
                                >
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                            
                            <div className="space-y-6 text-gray-300">
                                <p className="text-lg">TedsWoodworking is the ultimate resource for hobbyists and professionals alike. Here is what you get with the complete package:</p>
                                
                                <ul className="space-y-4">
                                    {[
                                        "16,000 Done-For-You Woodworking Plans",
                                        "Step-By-Step Instructions & Photos",
                                        "Material & Cutting Lists for every project",
                                        "3D Modeling software included",
                                        "Lifetime Free Monthly Plans",
                                        "DWG/CAD Plan Viewer"
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex items-start space-x-3">
                                            <svg className="w-6 h-6 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                            <span className="font-medium text-white">{item}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="p-6 bg-indigo-900/20 border border-indigo-500/30 rounded-2xl mt-8">
                                    <h5 className="text-indigo-300 font-bold mb-2">Build anything from:</h5>
                                    <p className="text-sm">Beds, Adirondack Chairs, Birdhouses, Cabinets, Coffee Tables, Decks, Dog Houses, and thousands more.</p>
                                </div>
                                
                                <div className="flex flex-col space-y-4 pt-6">
                                    <a
                                        href="https://d090595on4uf9p6ira2jqvqo2v.hop.clickbank.net"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block w-full text-center px-8 py-4 bg-indigo-600 text-white font-bold text-xl rounded-xl hover:bg-indigo-500 transition-all shadow-lg"
                                    >
                                        Claim Your 16,000 Plans Now
                                    </a>
                                    <button 
                                        onClick={() => setShowPromoDetails(false)}
                                        className="text-gray-500 hover:text-gray-400 text-sm font-medium"
                                    >
                                        Maybe Later
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
