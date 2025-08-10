import React, { useEffect, useState } from 'react';
import { Search, TrendingUp, MapPin, Users, Clock } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface UserProfile {
  _id: string;
  username: string;
  profilePic?: { url: string };
  bio?: string;
  isFollowed: boolean;
}

const Explore: React.FC = () => {
  const { backendURL, user } = useAuth();
  const token = localStorage.getItem('vistagram_token');
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('trending');
  const [users, setUsers] = useState<UserProfile[]>([]);

  const exploreItems = [
    {
      id: 1,
      type: 'post',
      image:
        'https://images.pexels.com/photos/1647220/pexels-photo-1647220.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&dpr=2',
      likes: 2543,
      location: 'Swiss Alps',
    },
    {
      id: 2,
      type: 'album',
      image:
        'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&dpr=2',
      memberCount: 12,
      title: 'Sunset Beach Vibes',
    },
    // ... other explore items ...
  ];

  const filters = [
    { id: 'trending', label: 'Trending', icon: TrendingUp },
    { id: 'nearby', label: 'Nearby', icon: MapPin },
    { id: 'albums', label: 'Albums', icon: Users },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'users', label: 'Users', icon: Users },
  ];

  useEffect(() => {
    if (!user || !token) return;
    if (activeFilter !== 'users') return;

    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${backendURL}/api/users/explore`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, [activeFilter, backendURL, user, token]);

  const handleFollow = async (userId: string) => {
    try {
      await axios.post(
        `${backendURL}/api/follow/follow/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isFollowed: true } : u))
      );
    } catch (error) {
      console.error('Follow error:', error);
    }
  };

  const handleUnfollow = async (userId: string) => {
    try {
      await axios.delete(`${backendURL}/api/follow/unfollow/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isFollowed: false } : u))
      );
    } catch (error) {
      console.error('Unfollow error:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      {/* Search Section */}
      <div className="p-4 mb-4">
        <div className="relative mb-4">
          <Search
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search places, people, or tags..."
            className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Trending Tags */}
        <div className="mb-6">
          <h2 className="text-white font-semibold mb-3">Trending</h2>
          <div className="flex flex-wrap gap-2">
            {/* Add trending tags here if you want */}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 mb-6">
        <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
          {filters.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveFilter(id)}
              className={`flex-shrink-0 flex items-center space-x-2 px-4 py-2 rounded-xl border transition-all ${
                activeFilter === id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 border-transparent text-white'
                  : 'bg-white/10 border-white/20 text-gray-300 hover:bg-white/20'
              }`}
            >
              <Icon size={16} />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Explore Grid */}
      <div className="px-2">
        {activeFilter === 'users' ? (
          <div className="grid grid-cols-2 gap-2">
            {users.map((u) => (
              <div
                key={u._id}
                onClick={() => navigate(`/profile/${u.username}`)}
                className="flex items-center justify-between bg-black/20 p-3 rounded-xl cursor-pointer hover:bg-black/30"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={u.profilePic?.url || 'https://images.pexels.com/photos/1647220/pexels-photo-1647220.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&dpr=2'}
                    alt={u.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-white font-semibold">{u.username}</p>
                    <p className="text-gray-400 text-sm">{u.bio || 'No bio'}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    u.isFollowed ? handleUnfollow(u._id) : handleFollow(u._id);
                  }}
                  className={`px-3 py-1 rounded ${
                    u.isFollowed ? 'bg-red-600 text-white' : 'bg-purple-600 text-white'
                  }`}
                >
                  {u.isFollowed ? 'Unfollow' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {exploreItems.map((item) => (
              <div
                key={item.id}
                className="relative aspect-square bg-black/20 rounded-2xl overflow-hidden hover:scale-95 transition-transform cursor-pointer group"
              >
                <img
                  src={item.image}
                  alt=""
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3">
                    {item.type === 'post' ? (
                      <div>
                        <div className="flex items-center space-x-1 text-white mb-1">
                          <span className="text-sm font-semibold">
                            {item.likes?.toLocaleString()} likes
                          </span>
                        </div>
                        {item.location && (
                          <div className="flex items-center space-x-1">
                            <MapPin size={12} className="text-gray-300" />
                            <span className="text-xs text-gray-300">
                              {item.location}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="text-white font-semibold text-sm mb-1">
                          {item.title}
                        </p>
                        <div className="flex items-center space-x-1">
                          <Users size={12} className="text-gray-300" />
                          <span className="text-xs text-gray-300">
                            {item.memberCount} members
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="absolute top-3 right-3">
                  {item.type === 'album' && (
                    <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                      <Users size={14} className="text-black" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Load More */}
      <div className="p-4 mt-6">
        <button className="w-full py-3 bg-white/10 border border-white/20 rounded-2xl text-gray-300 hover:bg-white/20 hover:text-white transition-all">
          Load More
        </button>
      </div>
    </div>
  );
};

export default Explore;
