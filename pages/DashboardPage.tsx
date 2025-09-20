import React, { useState, useMemo, useRef } from 'react';
import { useBlog } from '../contexts/BlogContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const PostsManager = () => {
    const { posts, deletePost } = useBlog();
    const { currentUser } = useAuth();

    const userPosts = useMemo(() =>
        posts
            .filter(p => p.authorId === currentUser?.id)
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
        [posts, currentUser]
    );

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Posts</h2>
                <Link to="/new-post" className="bg-sky-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-sky-600 transition-colors duration-300">
                    Create New Post
                </Link>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Title</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Status</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Last Updated</th>
                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {userPosts.map(post => (
                            <tr key={post.id} className="transition-colors duration-300 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{post.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {post.isPublished ?
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Published</span> :
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Draft</span>
                                    }
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(post.updatedAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                    <Link to={`/edit-post/${post.id}`} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors duration-300">Edit</Link>
                                    <button onClick={() => window.confirm('Are you sure?') && deletePost(post.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 transition-colors duration-300">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {userPosts.length === 0 && <p className="text-center py-8 text-slate-500 dark:text-slate-400">You haven't created any posts yet.</p>}
            </div>
        </>
    );
};

const CategoryManager = () => {
    const { categories, addCategory, deleteCategory } = useBlog();
    const [newCategoryName, setNewCategoryName] = useState('');

    const handleAddCategory = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCategoryName.trim()) {
            const result = addCategory(newCategoryName.trim());
            if (result) {
                setNewCategoryName('');
            } else {
                alert('Category already exists.');
            }
        }
    };

    return (
        <>
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">Manage Categories</h2>
            <form onSubmit={handleAddCategory} className="flex gap-2 mb-6">
                <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name"
                    className="flex-grow px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-sky-500 focus:border-sky-500"
                />
                <button type="submit" className="bg-sky-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-sky-600 transition-colors duration-300">Add</button>
            </form>
            <ul className="space-y-2">
                {categories.map(cat => (
                    <li key={cat.id} className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-700 rounded-md transition-colors duration-300 hover:bg-slate-200 dark:hover:bg-slate-600">
                        <span className="text-sm text-slate-700 dark:text-slate-200">{cat.name}</span>
                        <button onClick={() => deleteCategory(cat.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-xs transition-colors duration-300">Delete</button>
                    </li>
                ))}
            </ul>
        </>
    );
};

const WIDGETS: { [key: string]: { id: string; component: React.FC, title: string } } = {
    posts: { id: 'posts', component: PostsManager, title: 'My Posts' },
    categories: { id: 'categories', component: CategoryManager, title: 'Manage Categories' },
};

const DragHandle = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
    </svg>
);

const DashboardPage: React.FC = () => {
    const [widgets, setWidgets] = useState(['posts', 'categories']);
    const [draggingItemIndex, setDraggingItemIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragItem.current = position;
        setDraggingItemIndex(position);
        document.body.classList.add('grabbing');
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragOverItem.current = position;
        setDragOverIndex(position);
    };

    const handleDragEnd = () => {
        document.body.classList.remove('grabbing');
        dragItem.current = null;
        dragOverItem.current = null;
        setDraggingItemIndex(null);
        setDragOverIndex(null);
    };

    const handleDrop = () => {
        if (dragItem.current === null || dragOverItem.current === null || dragItem.current === dragOverItem.current) {
            handleDragEnd();
            return;
        }

        const newWidgets = [...widgets];
        const draggedItemContent = newWidgets.splice(dragItem.current, 1)[0];
        newWidgets.splice(dragOverItem.current, 0, draggedItemContent);

        setWidgets(newWidgets);
        handleDragEnd();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
            {widgets.map((widgetId, index) => {
                const WidgetComponent = WIDGETS[widgetId].component;
                const isDragging = draggingItemIndex === index;
                const isDragOver = dragOverIndex === index;

                return (
                    <div key={widgetId} className="transition-all duration-300">
                        {isDragOver && !isDragging && (
                            <div className="h-2 bg-sky-500/50 rounded-lg mb-8" />
                        )}
                        <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragEnter={(e) => handleDragEnter(e, index)}
                            onDragEnd={handleDragEnd}
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                            className={`bg-white dark:bg-slate-800 rounded-lg shadow-lg transition-all duration-300 ${isDragging ? 'opacity-50 ring-2 ring-sky-500 scale-105' : 'opacity-100'}`}
                        >
                            <div className="flex items-center p-4 border-b border-slate-200 dark:border-slate-700 cursor-grab">
                                <DragHandle />
                            </div>
                            <div className="p-6">
                                <WidgetComponent />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default DashboardPage;
