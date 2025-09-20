
import React from 'react';
import { Link } from 'react-router-dom';
import { Post, Category } from '../types';
import { useBlog } from '../contexts/BlogContext';
import HeartIcon from './HeartIcon';

interface PostCardProps {
  post: Post;
  category?: Category;
}

const PostCard: React.FC<PostCardProps> = ({ post, category }) => {
  const { isPostLiked } = useBlog();
  const snippet = post.content.substring(0, 150) + (post.content.length > 150 ? '...' : '');

  return (
    <article className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden transition-all duration-[600ms] hover:scale-105 hover:shadow-xl animate-fade-in-up flex flex-col group">
      {post.imageUrl && (
        <Link to={`/post/${post.id}`} className="block overflow-hidden">
            <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover transition-transform duration-500 ease-in-out group-hover:scale-105" />
        </Link>
      )}
      <div className="p-6 flex flex-col flex-grow">
        {category && (
          <span className="inline-block bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 text-xs font-semibold px-2.5 py-1 rounded-full mb-2 self-start">
            {category.name}
          </span>
        )}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          <Link to={`/post/${post.id}`} className="hover:text-sky-500 dark:hover:text-sky-400 transition-colors duration-300">
            {post.title}
          </Link>
        </h2>
        <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          <span>By {post.authorName}</span> &middot; <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="flex-grow">
            <p className="text-slate-600 dark:text-slate-300 mb-6">
            {snippet}
            </p>
        </div>
        <div className="flex justify-between items-center mt-auto">
          <Link to={`/post/${post.id}`} className="font-semibold text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors duration-300 self-start">
            Read more &rarr;
          </Link>
          <div className="flex items-center space-x-1 text-sm text-slate-500 dark:text-slate-400">
            <HeartIcon isLiked={isPostLiked(post.id)} className="h-5 w-5" />
            <span>{post.likes}</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;