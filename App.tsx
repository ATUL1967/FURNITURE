
import React, { useState } from 'react';
import { ImageEditor } from './components/ImageEditor';
import { VideoGenerator } from './components/VideoGenerator';
import { Blog } from './components/Blog';

type Feature = 'image' | 'video' | 'blog';

const App: React.FC = () => {
    const [activeFeature, setActiveFeature] = useState<Feature>('blog');

    const headerClasses = "text-4xl md:text-5xl font-extrabold text-center mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500";

    const NavButton: React.FC<{ feature: Feature, label: string }> = ({ feature, label }) => (
        <button
            onClick={() => setActiveFeature(feature)}
            className={`w-full px-4 py-3 text-lg font-semibold rounded-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                activeFeature === feature
                    ? 'bg-indigo-600 text-white shadow-lg transform scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className={headerClasses}>FURNITURE MADE EASY</h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
                        Your destination for furniture inspiration, paired with powerful AI tools to bring your design ideas to life.
                    </p>
                </header>

                <nav className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-12">
                    <NavButton feature="blog" label="Blog" />
                    <NavButton feature="image" label="Image Editor" />
                    <NavButton feature="video" label="Video Generator" />
                </nav>

                <main>
                    {activeFeature === 'blog' && <Blog />}
                    {activeFeature === 'image' && <ImageEditor />}
                    {activeFeature === 'video' && <VideoGenerator />}
                </main>

                 <footer className="text-center mt-16 text-gray-500 text-sm">
                    <p>Powered by Google Gemini. Create, innovate, and inspire.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;