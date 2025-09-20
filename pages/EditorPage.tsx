
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBlog } from '../contexts/BlogContext';
import { useAuth } from '../contexts/AuthContext';
import { generateBlogPost } from '../services/geminiService';
import LoadingSpinner from '../components/LoadingSpinner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const EditorPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { addPost, updatePost, getPostById, categories } = useBlog();
  const { currentUser } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [editorMode, setEditorMode] = useState<'simple' | 'markdown'>('simple');
  
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  const isEditing = Boolean(postId);

  useEffect(() => {
    if (isEditing) {
      const post = getPostById(postId!);
      if (post && post.authorId === currentUser?.id) {
        setTitle(post.title);
        setContent(post.content);
        setCategoryId(post.categoryId);
        setIsPublished(post.isPublished);
        setImageUrl(post.imageUrl);
      } else {
        navigate('/dashboard');
      }
    } else if (categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId, getPostById, currentUser, isEditing, navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) { // 2MB size limit
          alert('Image size should not exceed 2MB.');
          e.target.value = ''; // Reset file input
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          setImageUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };

  const handleSubmit = (e: React.FormEvent, publish: boolean) => {
    e.preventDefault();
    if (!title || !content || !categoryId) {
      alert("Please fill in all fields.");
      return;
    }

    const postData = {
      title,
      content,
      categoryId,
      authorId: currentUser!.id,
      isPublished: publish,
      imageUrl,
    };

    if (isEditing) {
      const existingPost = getPostById(postId!)!;
      updatePost({ ...existingPost, ...postData });
    } else {
      addPost(postData);
    }
    navigate('/dashboard');
  };

  const handleGenerateContent = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    setAiError('');
    try {
      const generatedContent = await generateBlogPost(aiPrompt);
      setContent(prev => prev ? `${prev}\n\n${generatedContent}` : generatedContent);
      setIsAiPanelOpen(false);
      setAiPrompt('');
    } catch (error: any) {
      setAiError(error.message || "An unknown error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg animate-fade-in-up">
      <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">{isEditing ? 'Edit Post' : 'Create New Post'}</h1>
      <form className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-sky-500 focus:border-sky-500"
            required
          />
        </div>
        
        <div>
            <label htmlFor="image" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Featured Image</label>
            <input
                type="file"
                id="image"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleImageChange}
                className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 dark:file:bg-sky-900/50 file:text-sky-700 dark:file:text-sky-300 hover:file:bg-sky-100 dark:hover:file:bg-sky-900"
            />
            {imageUrl && (
                <div className="mt-4 relative group">
                    <img src={imageUrl} alt="Preview" className="w-full h-auto max-h-64 object-cover rounded-md" />
                    <button
                        type="button"
                        onClick={() => setImageUrl(undefined)}
                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        aria-label="Remove image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="content" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Content</label>
            <div className="flex items-center space-x-4">
                <button
                type="button"
                onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
                className="flex items-center space-x-2 text-sm text-sky-500 hover:text-sky-600 font-semibold"
                >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>
                <span>Generate with AI</span>
                </button>
                <div className="flex items-center text-sm">
                    <span className="mr-2 text-slate-600 dark:text-slate-400">Editor:</span>
                    <div className="p-1 bg-slate-200 dark:bg-slate-700 rounded-lg flex space-x-1">
                        <button type="button" onClick={() => setEditorMode('simple')} className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${editorMode === 'simple' ? 'bg-white dark:bg-slate-800 text-sky-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600'}`}>
                            Simple
                        </button>
                        <button type="button" onClick={() => setEditorMode('markdown')} className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${editorMode === 'markdown' ? 'bg-white dark:bg-slate-800 text-sky-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600'}`}>
                            Markdown
                        </button>
                    </div>
                </div>
            </div>
          </div>
          {isAiPanelOpen && (
            <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-lg mb-4 animate-slide-down">
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">Describe the content you want to generate.</p>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g., A blog post about the benefits of React hooks for state management"
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-900 focus:ring-sky-500 focus:border-sky-500"
                rows={3}
              />
              <div className="flex items-center justify-end mt-2">
                {isGenerating && <LoadingSpinner size="5" />}
                <button type="button" onClick={handleGenerateContent} disabled={isGenerating || !aiPrompt} className="ml-2 bg-sky-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-sky-600 disabled:bg-slate-400">
                  {isGenerating ? 'Generating...' : 'Generate'}
                </button>
              </div>
              {aiError && <p className="text-red-500 text-sm mt-2">{aiError}</p>}
            </div>
          )}

          {editorMode === 'simple' ? (
             <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-sky-500 focus:border-sky-500"
                rows={15}
                required
            ></textarea>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-slate-300 dark:border-slate-600 rounded-md overflow-hidden">
                <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full h-96 md:h-[500px] p-3 border-0 border-r border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-0 focus:outline-none resize-none font-mono"
                    placeholder="Write your Markdown here..."
                    required
                ></textarea>
                <div className="w-full h-96 md:h-[500px] p-3 overflow-y-auto prose dark:prose-invert max-w-none bg-slate-50 dark:bg-slate-900">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                </div>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-sky-500 focus:border-sky-500"
            required
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center justify-end space-x-4">
          <button type="button" onClick={(e) => handleSubmit(e, false)} className="px-6 py-2 border border-slate-300 dark:border-slate-500 rounded-md text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors duration-300">
            Save as Draft
          </button>
          <button type="button" onClick={(e) => handleSubmit(e, true)} className="px-6 py-2 bg-sky-500 text-white rounded-md text-sm font-medium hover:bg-sky-600 transition-colors duration-300">
            {isEditing ? 'Update Post' : 'Publish Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditorPage;