// src/components/PostCard.tsx
import React, { useState, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  Share,
  MoreHorizontal,
  MapPin,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth";
import { Navigate, useNavigate } from "react-router-dom";

interface Location {
  type?: string;
  coordinates?: [number, number];
  name?: string;
}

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
  location?: Location;
  likesCount?: number;
  sharesCount?: number;
  commentsCount?: number;
  createdAt?: string;
  likedByMe?: boolean;
}

interface CommentItem {
  _id: string;
  postId: string;
  userId: string;
  username?: string;
  text: string;
  createdAt: string;
}

interface PostCardProps {
  post: Post;
}

const CommentsList: React.FC<{
  postId: string;
  backendURL: string;
  token: string | null;
  onNewComment: (c: CommentItem) => void;
}> = ({ postId, backendURL, token, onNewComment }) => {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${backendURL}/api/posts/${postId}/comments`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setComments(res.data.comments || []);
    } catch (err) {
      console.error("Failed to load comments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const handlePostComment = async () => {
    if (!token) {
      alert("Please login to comment");
      return;
    }
    if (!text.trim()) return;
    setPosting(true);
    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${postId}/comments`,
        { text: text.trim() },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.status === 201) {
        const created = res.data;
        setComments((prev) => [created, ...prev]);
        setText("");
        onNewComment(created);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to post comment.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="mt-3">
      <div className="flex items-center space-x-2 mb-2">
        <MessageCircle size={16} className="text-gray-400" />
        <span className="text-gray-400 text-sm">Comments</span>
      </div>

      <div className="space-y-2 mb-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 resize-none focus:outline-none"
          rows={2}
        />
        <div className="flex justify-end">
          <button
            onClick={handlePostComment}
            disabled={posting}
            className="bg-purple-500 text-white px-4 py-2 rounded-xl disabled:opacity-50"
          >
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">Loading comments...</p>
      ) : (
        <div className="space-y-2">
          {comments.map((c) => (
            <div key={c._id} className="bg-white/5 p-3 rounded-lg">
              <div className="text-xs text-gray-300 font-semibold">
                {c.username || "User"}
              </div>
              <div className="text-sm text-gray-200">{c.text}</div>
              <div className="text-xs text-gray-400">
                {new Date(c.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-gray-400 text-sm">No comments yet</p>
          )}
        </div>
      )}
    </div>
  );
};

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { backendURL } = useAuth();
  const token = localStorage.getItem("vistagram_token");

  const [likesCount, setLikesCount] = useState<number>(post.likesCount ?? 0);
  const [liked, setLiked] = useState<boolean>(!!post.likedByMe);
  const [sharesCount, setSharesCount] = useState<number>(post.sharesCount ?? 0);
  const [commentsCount, setCommentsCount] = useState<number>(
    post.commentsCount ?? 0
  );
  const [liking, setLiking] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    // keep counts in sync if props change
    setLikesCount(post.likesCount ?? 0);
    setLiked(!!post.likedByMe);
    setSharesCount(post.sharesCount ?? 0);
    setCommentsCount(post.commentsCount ?? 0);
  }, [post]);

  const handleLike = async () => {
    if (!token) {
      alert("Please login to like posts");
      return;
    }
    setLiking(true);

    const prevLiked = liked;
    // optimistic update
    setLiked(!prevLiked);
    setLikesCount((prev) => prev + (prevLiked ? -1 : 1));

    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${post._id}/like`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data && typeof res.data.likesCount === "number") {
        setLikesCount(res.data.likesCount);
      }
      if (typeof res.data.liked === "boolean") {
        setLiked(res.data.liked);
      }
    } catch (err) {
      console.error("Like/unlike error:", err);
      // rollback to previous state correctly:
      setLiked(prevLiked);
      setLikesCount((prev) => prev + (prevLiked ? 1 : -1));
      alert("Failed to like/unlike post");
    } finally {
      setLiking(false);
    }
  };

  const handleShare = async () => {
    if (!token) {
      alert("Please login to share posts");
      return;
    }
    setSharing(true);
    try {
      const res = await axios.post(
        `${backendURL}/api/posts/${post._id}/share`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data) {
        // update shares count from backend (authoritative)
        setSharesCount(res.data.sharesCount ?? sharesCount + 1);
        const shareUrl = res.data.shareUrl;

        // Prefer native share (mobile / supported browsers)
        if ((navigator as any).share) {
          try {
            await (navigator as any).share({
              title: post.userId.username,
              text: post.caption ?? "",
              url: shareUrl,
            });
            // if native share used, we're done
            return;
          } catch (e) {
            // user cancelled native share or it failed — continue to fallback
            console.warn("Native share failed or cancelled", e);
          }
        }

        // Fallback: try copying to clipboard, then open in new tab
        try {
          if (
            navigator.clipboard &&
            typeof navigator.clipboard.writeText === "function"
          ) {
            await navigator.clipboard.writeText(shareUrl);
          }
        } catch (clipErr) {
          // clipboard might fail in some browsers/contexts — ignore silently
          console.warn("Clipboard write failed", clipErr);
        }

        // Open the share URL in a new tab (useful so user sees the post immediately)
        try {
          window.open(shareUrl, "_blank", "noopener,noreferrer");
        } catch (openErr) {
          console.warn("Unable to open share link in new tab", openErr);
        }

        // Inform the user (non-blocking)
        try {
          // only alert if clipboard was successful or window.open executed — soft UX
          if (
            navigator.clipboard &&
            typeof navigator.clipboard.writeText === "function"
          ) {
            alert("Share link copied to clipboard!");
          } else {
            alert("Share link opened in a new tab.");
          }
        } catch (uiErr) {
          // ignore UI errors
        }
      }
    } catch (err) {
      console.error(err);
      alert("Failed to create share link");
    } finally {
      setSharing(false);
    }
  };

  const onNewComment = (c: CommentItem) => {
    setCommentsCount((prev) => prev + 1);
  };
  const navigate=useNavigate()
  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/10">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div onClick={()=>{navigate(`/profile/${post.userId.username}`)}} className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 p-0.5">
            <img 
              src={
                (post.userId && post.userId.profilePic) ||
                "https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&dpr=2"
              }
              alt={post.userId.username}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <div>
            <div onClick={()=>{navigate(`/profile/${post.userId.username}`)}} className="flex items-center space-x-1">
              <p className="text-white font-semibold text-sm">
                {post.userId.username}
              </p>
              {post.userId.isVerified && (
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
            {post.location && (
              <div className="flex items-center space-x-1">
                <MapPin size={12} className="text-gray-400" />
                <p className="text-gray-400 text-xs">
                  {post.location.name ? post.location.name : "Unknown Location"}
                </p>
              </div>
            )}
          </div>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="relative">
        <img
          src={post.image.url}
          alt="Post"
          className="w-full aspect-square object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              disabled={liking}
              className={`transition-transform ${
                liked ? "text-pink-400" : "text-gray-400"
              }`}
            >
              <Heart size={24} fill={liked ? "currentColor" : "none"} />
            </button>

            <button
              onClick={() => setShowComments((s) => !s)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <MessageCircle size={24} />
            </button>

            <button
              onClick={handleShare}
              disabled={sharing}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <Share size={24} />
            </button>
          </div>

          <p className="text-gray-400 text-sm">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </p>
        </div>

        <p className="text-white font-semibold text-sm mb-1">
          {likesCount.toLocaleString()} likes
        </p>
        <p className="text-gray-400 text-xs mb-2">
          {sharesCount.toLocaleString()} shares •{" "}
          {commentsCount.toLocaleString()} comments
        </p>

        <div className="text-sm mb-2">
          <span className="text-white font-semibold mr-2">
            {post.userId.username}
          </span>
          <span className="text-gray-300">{post.caption}</span>
        </div>

        {showComments && (
          <CommentsList
            postId={post._id}
            backendURL={backendURL}
            token={localStorage.getItem("vistagram_token")}
            onNewComment={onNewComment}
          />
        )}
      </div>
    </div>
  );
};

export default PostCard;
