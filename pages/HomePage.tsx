import React, { useState, useMemo } from 'react';
import { useBlog } from '../contexts/BlogContext';
import PostCard from '../components/PostCard';
import { Post, Category } from '../types';

const HomePage: React.FC = () => {
  const { posts, categories, loading } = useBlog();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const publishedPosts = useMemo(() => posts.filter(p => p.isPublished), [posts]);

  const filteredPosts = useMemo(() => {
    return publishedPosts
      .filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        post.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter(post => 
        selectedCategory ? post.categoryId === selectedCategory : true
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [publishedPosts, searchTerm, selectedCategory]);

  const getCategoryById = (id: string): Category | undefined => categories.find(c => c.id === id);

  if (loading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white/50 dark:bg-slate-800/50 rounded-lg shadow-lg p-6">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4 animate-pulse"></div>
                    <div className="h-8 bg-slate-300 dark:bg-slate-600 rounded w-3/4 mb-3 animate-pulse"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-6 animate-pulse"></div>
                    <div className="space-y-3">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                    </div>
                </div>
            ))}
        </div>
    );
  }

  return (
    <div className="space-y-12 animate-fade-in-up">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">Welcome to the Blog</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Discover articles on technology, lifestyle, and more.</p>
      </div>

      <div className="sticky top-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm py-4 z-40 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 px-4">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="w-full md:w-64 px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map(post => (
            <PostCard key={post.id} post={post} category={getCategoryById(post.categoryId)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white/50 dark:bg-slate-800/50 rounded-lg">
          <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-300">No Posts Found</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
};

export default HomePage;