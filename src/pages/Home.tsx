import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard'; // Adjust path if needed
import { useAuth } from '../hooks/useAuth';

interface Post {
  _id: string;
  userId: {
    username: string;
    profilePic?: string;
    isVerified?: boolean;
  };
  image: {
    url: string;
  };
  caption?: string;
  location?: string;
  likesCount?: number;
  createdAt?: string;
}

const Home: React.FC = () => {
  const { user, backendURL } = useAuth();
  const token = localStorage.getItem('vistagram_token');

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !token) return;

    const fetchFeed = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`${backendURL}/api/posts/feed`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { page: 1, limit: 20 },
        });
        setPosts(res.data.posts);
      } catch (err) {
        setError('Failed to load posts');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
  }, [user, token, backendURL]);

  return (
    <div className="max-w-md mx-auto px-4">
      {loading && <p className="text-center text-gray-400">Loading posts...</p>}
      {error && <p className="text-center text-red-500">{error}</p>}
      {!loading && posts.length === 0 && (
        <p className="text-center text-gray-400">No posts to show.</p>
      )}
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
};

export default Home;
