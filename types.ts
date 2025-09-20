
export interface User {
  id: string;
  username: string;
  password?: string; // Only present during signup, not stored in "session"
}

export interface Category {
  id: string;
  name: string;
}

export interface Comment {
  id: string;
  postId: string;
  author: string; // For simplicity, just a name. Could be linked to User ID.
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  categoryId: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  imageUrl?: string;
  likes: number;
}