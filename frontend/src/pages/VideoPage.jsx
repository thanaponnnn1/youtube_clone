import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ThumbsUp,
  BookMarked,
  Share2,
  Eye,
  Send,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Layout from "../components/Layout";
import VideoCard from "../components/VideoCard";
import { videoApi } from "../api/videoApi";
import useAuthStore from "../store/authStore";
import { cn } from "@/lib/utils";

function VideoPage() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, setUser } = useAuthStore();
  const [comment, setComment] = useState("");
  const [showDescription, setShowDescription] = useState(false);
  const [commentError, setCommentError] = useState("");
  const hasTrackedView = useRef(false);

  // ─── Fetch Video ────────────────────────────────────────────────
  const {
    data: videoData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["video", videoId],
    queryFn: () => videoApi.getVideoById(videoId).then((r) => r.data),
    enabled: !!videoId,
  });

  // ─── Fetch Related Videos ───────────────────────────────────────
  const { data: relatedData } = useQuery({
    queryKey: ["related-videos", videoData?.video?.category],
    queryFn: () =>
      videoApi
        .getAllVideos({
          category: videoData?.video?.category,
          limit: 8,
        })
        .then((r) => r.data),
    enabled: !!videoData?.video?.category,
  });

  // ─── Track View ─────────────────────────────────────────────────
  useEffect(() => {
    if (isAuthenticated && videoId && !hasTrackedView.current) {
      hasTrackedView.current = true;
      videoApi.updateVideoAsViewed(videoId).catch(console.error);
    }
  }, [videoId, isAuthenticated]);

  // ─── Toggle Like ─────────────────────────────────────────────────
  const likeMutation = useMutation({
    mutationFn: () => videoApi.toggleLike(videoId),
    onSuccess: (res) => {
      queryClient.invalidateQueries(["video", videoId]);
      if (res.data?.user) setUser(res.data.user);
    },
  });

  // ─── Toggle Bookmark ─────────────────────────────────────────────
  const bookmarkMutation = useMutation({
    mutationFn: () => videoApi.toggleBookmark(videoId),
    onSuccess: (res) => {
      if (res.data?.user) setUser(res.data.user);
    },
  });

  // ─── Add Comment ─────────────────────────────────────────────────
  const commentMutation = useMutation({
    mutationFn: () => videoApi.addComment(videoId, comment),
    onSuccess: () => {
      setComment("");
      setCommentError("");
      queryClient.invalidateQueries(["video", videoId]);
    },
    onError: (err) => {
      setCommentError(
        err.response?.data?.message || "Failed to add comment."
      );
    },
  });

  const handleComment = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!comment.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }
    commentMutation.mutate();
  };

  // ─── Derived State ───────────────────────────────────────────────
  const video = videoData?.video;

  const isLiked = user?.likedVideos?.some(
    (lv) => lv.videoId?._id === videoId || lv.videoId === videoId
  );

  const isBookmarked = user?.savedVideos?.some(
    (sv) => sv.videoId?._id === videoId || sv.videoId === videoId
  );

  // ─── Loading State ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <Layout>
        <VideoPageSkeleton />
      </Layout>
    );
  }

  // ─── Error State ─────────────────────────────────────────────────
  if (isError || !video) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <p className="text-xl font-semibold">Video not found</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate("/")}
          >
            Back to Home
          </Button>
        </div>
      </Layout>
    );
  }

  // Filter related videos (ไม่รวม video ปัจจุบัน)
  const relatedVideos =
    relatedData?.videos?.filter((v) => v._id !== videoId) || [];

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-6 max-w-screen-xl mx-auto">
        {/* ── Left: Video Player + Info ────────────────────────── */}
        <div className="flex-1 min-w-0">
          {/* Video Player */}
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden">
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className="w-full h-full"
              poster={video.thumbnailUrl}
            />
          </div>

          {/* Title */}
          <h1 className="text-xl font-bold mt-4 leading-snug">
            {video.title}
          </h1>

          {/* Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-3">
            {/* Author Info */}
            <Link
              to={`/profile/${video.author?._id}`}
              className="flex items-center gap-3 group"
            >
              <Avatar className="w-10 h-10">
                <AvatarImage
                  src={video.author?.profileImage}
                  alt={video.author?.name}
                />
                <AvatarFallback className="bg-red-500 text-white">
                  {video.author?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold group-hover:text-blue-600 transition-colors">
                  {video.author?.name}
                </p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Eye className="w-3 h-3" />
                  <span>{video.viewCount?.toLocaleString() || 0} views</span>
                  <span>•</span>
                  <span>
                    {formatDistanceToNow(new Date(video.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
            </Link>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {/* Like Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/login");
                    return;
                  }
                  likeMutation.mutate();
                }}
                disabled={likeMutation.isPending}
                className={cn(
                  "flex items-center gap-1.5",
                  isLiked && "bg-blue-50 border-blue-300 text-blue-600"
                )}
              >
                <ThumbsUp
                  className={cn("w-4 h-4", isLiked && "fill-blue-600")}
                />
                <span>{video.likes?.length || 0}</span>
              </Button>

              {/* Bookmark Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/login");
                    return;
                  }
                  bookmarkMutation.mutate();
                }}
                disabled={bookmarkMutation.isPending}
                className={cn(
                  "flex items-center gap-1.5",
                  isBookmarked && "bg-yellow-50 border-yellow-300 text-yellow-600"
                )}
              >
                <BookMarked
                  className={cn(
                    "w-4 h-4",
                    isBookmarked && "fill-yellow-500"
                  )}
                />
                {isBookmarked ? "Saved" : "Save"}
              </Button>

              {/* Share Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Link copied!");
                }}
                className="flex items-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                Share
              </Button>
            </div>
          </div>

          {/* Tags */}
          {video.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {video.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="bg-gray-100 rounded-xl p-4 mt-4">
            <button
              onClick={() => setShowDescription((prev) => !prev)}
              className="flex items-center gap-2 text-sm font-semibold w-full text-left"
            >
              {showDescription ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
              Description
            </button>

            {showDescription && (
              <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap leading-relaxed">
                {video.description || "No description provided."}
              </p>
            )}
          </div>

          {/* ── Comments Section ──────────────────────────────── */}
          <div className="mt-6">
            <h2 className="text-lg font-bold mb-4">
              {video.comments?.length || 0} Comments
            </h2>

            {/* Comment Input */}
            {isAuthenticated ? (
              <form onSubmit={handleComment} className="flex gap-3 mb-6">
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarImage
                    src={user?.profileImage}
                    alt={user?.name}
                  />
                  <AvatarFallback className="bg-red-500 text-white text-xs">
                    {user?.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex flex-col gap-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      setCommentError("");
                    }}
                    rows={2}
                    className="resize-none text-sm"
                    disabled={commentMutation.isPending}
                  />
                  {commentError && (
                    <p className="text-red-500 text-xs">{commentError}</p>
                  )}
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={
                        commentMutation.isPending || !comment.trim()
                      }
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {commentMutation.isPending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5" />
                          Comment
                        </div>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="bg-gray-50 rounded-xl p-4 mb-6 text-center">
                <p className="text-sm text-gray-500">
                  <Link
                    to="/login"
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Sign in
                  </Link>{" "}
                  to leave a comment
                </p>
              </div>
            )}

            {/* Comment List */}
            <div className="flex flex-col gap-4">
              {video.comments?.length > 0 ? (
                [...video.comments]
                  .reverse()
                  .map((c) => (
                    <CommentItem key={c._id} comment={c} />
                  ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">
                  No comments yet. Be the first!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Right: Related Videos ────────────────────────────── */}
        <aside className="w-full lg:w-80 xl:w-96 shrink-0">
          <h2 className="text-base font-bold mb-4">Related Videos</h2>
          <div className="flex flex-col gap-4">
            {relatedVideos.length > 0 ? (
              relatedVideos.map((v) => (
                <RelatedVideoCard key={v._id} video={v} />
              ))
            ) : (
              <p className="text-sm text-gray-400">
                No related videos found.
              </p>
            )}
          </div>
        </aside>
      </div>
    </Layout>
  );
}

// ── Comment Item ─────────────────────────────────────────────────────
function CommentItem({ comment }) {
  return (
    <div className="flex gap-3">
      <Avatar className="w-8 h-8 shrink-0">
        <AvatarImage
          src={comment.author?.profileImage}
          alt={comment.author?.name}
        />
        <AvatarFallback className="bg-gray-400 text-white text-xs">
          {comment.author?.name?.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">
            {comment.author?.name}
          </span>
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(comment.createdAt), {
              addSuffix: true,
            })}
          </span>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">
          {comment.content}
        </p>
      </div>
    </div>
  );
}

// ── Related Video Card (Horizontal) ─────────────────────────────────
function RelatedVideoCard({ video }) {
  return (
    <Link
      to={`/watch/${video._id}`}
      className="flex gap-2 group"
    >
      {/* Thumbnail */}
      <div className="relative w-40 aspect-video rounded-lg overflow-hidden bg-gray-200 shrink-0">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
      {/* Info */}
      <div className="flex flex-col gap-1 min-w-0">
        <p className="text-sm font-medium line-clamp-2 group-hover:text-blue-600 transition-colors">
          {video.title}
        </p>
        <p className="text-xs text-gray-500">{video.author?.name}</p>
        <p className="text-xs text-gray-400">
          {video.viewCount?.toLocaleString() || 0} views
        </p>
      </div>
    </Link>
  );
}

// ── Page Skeleton ────────────────────────────────────────────────────
function VideoPageSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-pulse">
      <div className="flex-1">
        <div className="aspect-video bg-gray-200 rounded-xl" />
        <div className="h-7 bg-gray-200 rounded mt-4 w-3/4" />
        <div className="flex gap-3 mt-3">
          <div className="w-10 h-10 bg-gray-200 rounded-full" />
          <div className="flex flex-col gap-2 flex-1">
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="h-3 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
      <div className="w-full lg:w-80">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-2 mb-4">
            <div className="w-40 aspect-video bg-gray-200 rounded-lg shrink-0" />
            <div className="flex flex-col gap-2 flex-1">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default VideoPage;