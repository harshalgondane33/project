// src/pages/Profile.tsx
import React, { useEffect, useRef, useState } from "react";
import { Settings, Grid, Heart, Bookmark, MessageCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import axios from "axios";
import { useParams } from "react-router-dom";
import PostCard from "../components/PostCard";

interface Post {
  _id: string;
  image: {
    url: string;
  };
  caption?: string;
}

interface UserProfile {
  _id: string;
  username: string;
  profilePic?: { url: string } | string;
  bio?: string;
  isVerified?: boolean;
}

const Profile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: loggedInUser, backendURL } = useAuth();

  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [followers, setFollowers] = useState<UserProfile[]>([]);
  const [following, setFollowing] = useState<UserProfile[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");

  // NEW: controls for "expanded feed" (non-modal) view
  const [expandedView, setExpandedView] = useState(false);
  const [selectedPostIndex, setSelectedPostIndex] = useState<number | null>(null);
  const postRefs = useRef<(HTMLDivElement | null)[]>([]);

  const token = localStorage.getItem("vistagram_token");

  const isOwnProfile = profileUser?._id === loggedInUser?.id;

  useEffect(() => {
    if (!username || !token) return;

    const fetchProfileAndData = async () => {
      setLoading(true);
      try {
        const resProfile = await axios.get(
          `${backendURL}/api/users/username/${username}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setProfileUser(resProfile.data);

        const resPosts = await axios.get(
          `${backendURL}/api/posts/user/${resProfile.data._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPosts(resPosts.data || []);

        const resFollowers = await axios.get(
          `${backendURL}/api/follow/followers/${resProfile.data._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFollowers(resFollowers.data || []);

        const resFollowing = await axios.get(
          `${backendURL}/api/follow/following/${resProfile.data._id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFollowing(resFollowing.data || []);

        // determine whether logged-in user follows this profile user
        const loggedInUserFollows = (resFollowers.data || []).some(
          (follower: UserProfile) => follower._id === loggedInUser?.id
        );
        setIsFollowing(loggedInUserFollows);
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, backendURL, token, loggedInUser]);

  const handleFollow = async () => {
    if (!profileUser?._id) return;
    try {
      await axios.post(
        `${backendURL}/api/follow/follow/${profileUser._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsFollowing(true);
      setFollowers((prev) => [
        ...prev,
        { _id: loggedInUser!.id, username: loggedInUser!.username } as UserProfile,
      ]);
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  const handleUnfollow = async () => {
    if (!profileUser?._id) return;
    try {
      await axios.delete(`${backendURL}/api/follow/unfollow/${profileUser._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIsFollowing(false);
      setFollowers((prev) => prev.filter((f) => f._id !== loggedInUser!.id));
    } catch (error) {
      console.error("Unfollow error:", error);
    }
  };

  // When the expandedView opens and we have a selected index, scroll that post into view
  useEffect(() => {
    if (expandedView && selectedPostIndex !== null) {
      // small timeout to ensure refs are attached after render
      setTimeout(() => {
        postRefs.current[selectedPostIndex!]?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }, [expandedView, selectedPostIndex]);

  // Utility to order posts so selected post is first (if expanded)
  const getOrderedPosts = () => {
    if (!expandedView || selectedPostIndex === null) return posts;
    const selected = posts[selectedPostIndex];
    if (!selected) return posts;
    return [selected, ...posts.filter((_, i) => i !== selectedPostIndex)];
  };

  if (loading) return <div className="p-4">Loading profile...</div>;

  return (
    <div className="max-w-md mx-auto">
      {/* Profile Header */}
      <div className="px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 p-0.5">
                <img
                  src={
                    // handle profilePic shape as object or direct string
                    profileUser?.profilePic && typeof profileUser.profilePic !== "string"
                      ? profileUser.profilePic.url
                      : (profileUser?.profilePic as string) ||
                        "https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2"
                  }
                  alt={profileUser?.username}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              {profileUser?.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-slate-950">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
          </div>

          {isOwnProfile && (
            <button className="text-gray-400 hover:text-white transition-colors">
              <Settings size={24} />
            </button>
          )}
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-1">
            {profileUser?.username}
          </h1>
          <p className="text-gray-400 mb-3">
            {profileUser?.bio || "Travel enthusiast and photographer"}
          </p>

          <div className="flex space-x-6">
            <div className="text-center">
              <p className="text-xl font-bold text-white">{posts.length}</p>
              <p className="text-sm text-gray-400">posts</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-white">{followers.length}</p>
              <p className="text-sm text-gray-400">followers</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-white">{following.length}</p>
              <p className="text-sm text-gray-400">following</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          {isOwnProfile ? (
            <button className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2.5 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all">
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={isFollowing ? handleUnfollow : handleFollow}
                className={`flex-1 ${
                  isFollowing
                    ? "bg-red-600 text-white"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                } py-2.5 rounded-xl font-semibold hover:opacity-90 transition-all`}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
              <button className="px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white hover:bg-white/20 transition-all">
                <MessageCircle size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-white/10">
        <div className="flex">
          {[
            { id: "posts", icon: Grid, label: "Posts" },
            { id: "liked", icon: Heart, label: "Liked" },
            { id: "saved", icon: Bookmark, label: "Saved" },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-4 border-t-2 transition-all ${
                activeTab === id
                  ? "border-purple-500 text-purple-400"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              <Icon size={20} />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      {activeTab === "posts" && (
        <>
          {/* Grid view (default) */}
          {!expandedView && (
            <div className="grid grid-cols-3 gap-1 p-1">
              {posts.map((post, index) => (
                <div
                  key={post._id}
                  className="aspect-square bg-black/20 rounded-lg overflow-hidden hover:scale-95 transition-transform cursor-pointer"
                  onClick={() => {
                    // Open expanded vertical feed and focus this post
                    setSelectedPostIndex(index);
                    setExpandedView(true);
                    // refs will be attached on next render and effect will scroll
                  }}
                >
                  <img
                    src={post.image.url}
                    alt={post.caption || `Post ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Expanded vertical feed view (full PostCard list) */}
          {expandedView && (
            <div className="p-4 space-y-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <button
                    className="text-gray-400 hover:text-white"
                    onClick={() => {
                      // back to grid
                      setExpandedView(false);
                      setSelectedPostIndex(null);
                    }}
                  >
                    ←
                  </button>
                  <p className="text-gray-300 text-sm">Posts</p>
                </div>
                <div>
                  {/* optional: keep a close/back control on right */}
                </div>
              </div>

              {getOrderedPosts().map((post, idx) => {
                // find original index to set scroll ref correctly
                // If selected was moved to first, idx=0 corresponds to selectedPostIndex; map ref positions to the current ordering
                return (
                  <div
                    key={post._id}
                    ref={(el) => {
                      // place refs for the ordered list
                      postRefs.current[idx] = el;
                    }}
                  >
                    <PostCard post={post as any} />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Empty states for other tabs */}
      {activeTab !== "posts" && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
            {activeTab === "liked" ? <Heart size={32} className="text-gray-400" /> : <Bookmark size={32} className="text-gray-400" />}
          </div>
          <p className="text-gray-400 text-lg font-medium mb-2">
            No {activeTab} yet
          </p>
          <p className="text-gray-500 text-sm text-center max-w-xs">
            {activeTab === "liked"
              ? "Posts you like will appear here"
              : "Posts you save will appear here"}
          </p>
        </div>
      )}
    </div>
  );
};

export default Profile;
