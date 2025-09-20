
import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBlog } from '../contexts/BlogContext';
import { useAuth } from '../contexts/AuthContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import HeartIcon from '../components/HeartIcon';

const PostPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const { getPostById, getCommentsByPostId, addComment, categories, toggleLikePost, isPostLiked } = useBlog();
  const { currentUser } = useAuth();
  const [commentText, setCommentText] = useState('');

  const post = useMemo(() => postId ? getPostById(postId) : undefined, [getPostById, postId]);
  const comments = useMemo(() => postId ? getCommentsByPostId(postId) : [], [getCommentsByPostId, postId]);
  
  const category = useMemo(() => post ? categories.find(c => c.id === post.categoryId) : undefined, [post, categories]);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim() && postId) {
      addComment({
        postId,
        author: currentUser?.username || 'Anonymous',
        content: commentText,
      });
      setCommentText('');
    }
  };

  if (!post) {
    return (
      <div className="text-center py-20 animate-fade-in-up">
        <h2 className="text-3xl font-bold text-slate-700 dark:text-slate-300">Post not found</h2>
        <p className="mt-4 text-slate-500 dark:text-slate-400">The post you are looking for does not exist.</p>
        <Link to="/" className="mt-6 inline-block bg-sky-500 text-white px-6 py-2 rounded-md hover:bg-sky-600 transition-colors duration-300">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-lg shadow-xl overflow-hidden animate-fade-in-up">
      {post.imageUrl && (
        <img src={post.imageUrl} alt={post.title} className="w-full h-64 md:h-96 object-cover" />
      )}
      <div className="p-6 md:p-10">
        <article>
            <header className="mb-8">
            {category && (
                <span className="inline-block bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 text-sm font-semibold px-3 py-1 rounded-full mb-4">
                {category.name}
                </span>
            )}
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">{post.title}</h1>
            <div className="text-md text-slate-500 dark:text-slate-400 flex items-center space-x-4">
                <span>By {post.authorName}</span>
                <span>&middot;</span>
                <span>Published on {new Date(post.createdAt).toLocaleDateString()}</span>
                <span>&middot;</span>
                <button onClick={() => toggleLikePost(post.id)} className="flex items-center space-x-2 group focus:outline-none">
                  <HeartIcon isLiked={isPostLiked(post.id)} />
                  <span className="font-semibold text-slate-600 dark:text-slate-300 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors duration-300">{post.likes}</span>
                </button>
            </div>
            </header>

            <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {post.content}
                </ReactMarkdown>
            </div>
        </article>
      </div>


      <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700 px-6 md:px-10 pb-8">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6">Comments ({comments.length})</h3>
        
        <form onSubmit={handleCommentSubmit} className="mb-8">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700 focus:ring-2 focus:ring-sky-500 focus:outline-none"
            rows={4}
            required
          ></textarea>
          <button type="submit" className="mt-3 bg-sky-500 text-white px-6 py-2 rounded-md hover:bg-sky-600 transition-colors duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed" disabled={!commentText.trim()}>
            Post Comment
          </button>
        </form>

        <div className="space-y-6">
          {comments.map(comment => (
            <div key={comment.id} className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg animate-fade-in-up">
              <div className="flex items-center mb-2">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{comment.author}</p>
                <span className="mx-2 text-slate-400">&middot;</span>
                <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(comment.createdAt).toLocaleString()}</p>
              </div>
              <p className="text-slate-700 dark:text-slate-300">{comment.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PostPage;