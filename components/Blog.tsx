import React from 'react';

// Mock data for blog posts
const blogPosts = [
    {
        id: 1,
        title: 'Choosing the Right Wood Type For Your Furniture',
        excerpt: 'From the classic appeal of oak to the modern elegance of walnut, the type of wood you choose has a profound impact on your furniture\'s look, feel, and longevity. This guide will help you decide.',
        imageUrl: 'https://picsum.photos/seed/wood/600/400',
        author: 'Jane Doe',
        date: 'October 26, 2023',
    },
    {
        id: 2,
        title: '5 Essential Tips for Small Space Furniture',
        excerpt: 'Living in a small space doesn\'t mean you have to compromise on style. Discover our top 5 tips for choosing furniture that is both beautiful and functional for compact living.',
        imageUrl: 'https://picsum.photos/seed/smallspace/600/400',
        author: 'John Smith',
        date: 'October 22, 2023',
    },
    {
        id: 3,
        title: 'The Art of Minimalism in Home Decor',
        excerpt: 'Minimalism is more than just an aesthetic; it\'s a philosophy. Learn how to create a serene and clutter-free home by selecting simple, high-quality furniture pieces that speak volumes.',
        imageUrl: 'https://picsum.photos/seed/minimalism/600/400',
        author: 'Emily White',
        date: 'October 18, 2023',
    },
    {
        id: 4,
        title: 'Sustainable Furniture: A Choice for a Better Planet',
        excerpt: 'Eco-friendly is the new luxury. Explore the world of sustainable furniture, from reclaimed materials to responsible manufacturing processes, and make a choice that\'s good for you and the Earth.',
        imageUrl: 'https://picsum.photos/seed/sustainable/600/400',
        author: 'Michael Green',
        date: 'October 15, 2023',
    },
];

const BlogCard: React.FC<typeof blogPosts[0]> = ({ title, excerpt, imageUrl, author, date }) => {
    return (
        <div className="bg-gray-800/50 rounded-2xl overflow-hidden shadow-xl transition-transform duration-300 hover:transform hover:-translate-y-2">
            <img src={imageUrl} alt={title} className="w-full h-48 object-cover" />
            <div className="p-6">
                <h3 className="text-xl font-bold mb-2 text-indigo-300">{title}</h3>
                <p className="text-gray-400 mb-4">{excerpt}</p>
                <div className="text-sm text-gray-500">
                    <span>By {author}</span> &bull; <span>{date}</span>
                </div>
            </div>
        </div>
    );
};

export const Blog: React.FC = () => {
    return (
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-100">From Our Blog</h2>
                <p className="text-lg text-gray-400 mt-2">Insights and inspiration for a beautifully furnished life.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {blogPosts.map(post => (
                    <BlogCard key={post.id} {...post} />
                ))}
            </div>

            <div className="mt-16">
                 <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 p-8 rounded-2xl text-center shadow-2xl">
                    <h3 className="text-3xl font-extrabold text-white mb-3">Discover Amazing Furniture Plans!</h3>
                    <p className="text-purple-200 mb-6 text-lg">
                        Get access to thousands of woodworking plans and build your dream furniture today.
                    </p>
                    <a
                        href="https://d090595on4uf9p6ira2jqvqo2v.hop.clickbank.net"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-8 py-3 bg-white text-indigo-600 font-bold text-lg rounded-full hover:bg-gray-200 transform transition-transform duration-300 hover:scale-105 shadow-lg"
                    >
                        Learn More
                    </a>
                </div>
            </div>
        </div>
    );
};