
import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Post, Category, Comment } from '../types';
import { LOCAL_STORAGE_KEYS } from '../constants';
import { useAuth } from './AuthContext';

interface BlogContextType {
  posts: Post[];
  categories: Category[];
  comments: Comment[];
  loading: boolean;
  addPost: (post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'authorName' | 'likes'>) => Post;
  updatePost: (post: Post) => void;
  deletePost: (postId: string) => void;
  getPostById: (postId: string) => Post | undefined;
  getCommentsByPostId: (postId: string) => Comment[];
  addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
  addCategory: (name: string) => Category | null;
  deleteCategory: (categoryId: string) => void;
  toggleLikePost: (postId: string) => void;
  isPostLiked: (postId: string) => boolean;
}

const BlogContext = createContext<BlogContextType | undefined>(undefined);

const getInitialData = <T,>(key: string, fallback: T[]): T[] => {
  try {
    const item = window.localStorage.getItem(key);
    if (item) return JSON.parse(item);
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  } catch (error) {
    console.error(`Error reading from local storage key "${key}":`, error);
    return fallback;
  }
};

const initialCategories: Category[] = [
  { id: '1', name: 'Technology' },
  { id: '2', name: 'Lifestyle' },
  { id: '3', name: 'Business' },
];

const initialPosts: Post[] = [
    {
        id: '1',
        title: 'Getting Started with React and Tailwind CSS',
        content: 'This is a detailed guide on how to set up a new React project with Tailwind CSS for rapid UI development. We will cover installation, configuration, and some best practices.',
        authorId: '101',
        authorName: 'Admin',
        categoryId: '1',
        isPublished: true,
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        imageUrl: 'https://placehold.co/600x400/0ea5e9/ffffff?text=React+Tailwind',
        likes: 12,
    },
    {
        id: '2',
        title: 'The Art of Minimalist Living',
        content: 'Discover the benefits of minimalism and how decluttering your life can lead to more happiness and freedom. This post explores practical tips to start your minimalist journey today.',
        authorId: '102',
        authorName: 'JaneDoe',
        categoryId: '2',
        isPublished: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        imageUrl: 'https://placehold.co/600x400/64748b/ffffff?text=Minimalism',
        likes: 25,
    },
];

export const BlogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPosts(getInitialData(LOCAL_STORAGE_KEYS.POSTS, initialPosts));
    setCategories(getInitialData(LOCAL_STORAGE_KEYS.CATEGORIES, initialCategories));
    setComments(getInitialData(LOCAL_STORAGE_KEYS.COMMENTS, []));
    setLikedPosts(getInitialData(LOCAL_STORAGE_KEYS.LIKED_POSTS, []));
    
    // Create a dummy admin if no user exists
    const users = getInitialData(LOCAL_STORAGE_KEYS.USERS, []);
    if (users.length === 0) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify([{id: '101', username: 'Admin'}]));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if(!loading) localStorage.setItem(LOCAL_STORAGE_KEYS.POSTS, JSON.stringify(posts));
  }, [posts, loading]);

  useEffect(() => {
    if(!loading) localStorage.setItem(LOCAL_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories, loading]);
  
  useEffect(() => {
    if(!loading) localStorage.setItem(LOCAL_STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  }, [comments, loading]);

  useEffect(() => {
    if(!loading) localStorage.setItem(LOCAL_STORAGE_KEYS.LIKED_POSTS, JSON.stringify(likedPosts));
  }, [likedPosts, loading]);

  const addPost = useCallback((postData: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'authorName' | 'likes'>): Post => {
    if (!currentUser) throw new Error("User not authenticated");
    const now = new Date().toISOString();
    const newPost: Post = {
      ...postData,
      id: Date.now().toString(),
      authorName: currentUser.username,
      createdAt: now,
      updatedAt: now,
      likes: 0,
    };
    setPosts(prev => [...prev, newPost]);
    return newPost;
  }, [currentUser]);

  const updatePost = useCallback((updatedPost: Post) => {
    const now = new Date().toISOString();
    setPosts(prev => prev.map(p => p.id === updatedPost.id ? { ...updatedPost, updatedAt: now } : p));
  }, []);

  const deletePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setComments(prev => prev.filter(c => c.postId !== postId)); // Also delete comments
  }, []);

  const getPostById = useCallback((postId: string) => posts.find(p => p.id === postId), [posts]);
  
  const getCommentsByPostId = useCallback((postId: string) => {
      return comments.filter(c => c.postId === postId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [comments]);
  
  const addComment = useCallback((commentData: Omit<Comment, 'id' | 'createdAt'>) => {
    const newComment: Comment = {
      ...commentData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setComments(prev => [...prev, newComment]);
  }, []);
  
  const addCategory = useCallback((name: string): Category | null => {
      const existing = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
      if (existing) return null;
      const newCategory: Category = { id: Date.now().toString(), name };
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
  }, [categories]);

  const deleteCategory = useCallback((categoryId: string) => {
      // Don't delete if posts are using it. A better UX would be to re-assign posts.
      const isUsed = posts.some(p => p.categoryId === categoryId);
      if (isUsed) {
          alert("Cannot delete category as it is currently in use by one or more posts.");
          return;
      }
      setCategories(prev => prev.filter(c => c.id !== categoryId));
  }, [posts]);

  const toggleLikePost = useCallback((postId: string) => {
    const isLiked = likedPosts.includes(postId);
    setPosts(prevPosts =>
      prevPosts.map(p => 
        p.id === postId ? { ...p, likes: isLiked ? p.likes - 1 : p.likes + 1 } : p
      )
    );
    setLikedPosts(prevLiked =>
      isLiked
        ? prevLiked.filter(id => id !== postId)
        : [...prevLiked, postId]
    );
  }, [likedPosts]);

  const isPostLiked = useCallback((postId: string) => {
    return likedPosts.includes(postId);
  }, [likedPosts]);

  return (
    <BlogContext.Provider value={{ posts, categories, comments, loading, addPost, updatePost, deletePost, getPostById, getCommentsByPostId, addComment, addCategory, deleteCategory, toggleLikePost, isPostLiked }}>
      {children}
    </BlogContext.Provider>
  );
};

export const useBlog = (): BlogContextType => {
  const context = useContext(BlogContext);
  if (context === undefined) {
    throw new Error('useBlog must be used within a BlogProvider');
  }
  return context;
};