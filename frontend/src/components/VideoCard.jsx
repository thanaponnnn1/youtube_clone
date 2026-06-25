import { Link } from "react-router-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

// Helper: แปลง duration วินาที → mm:ss
function formatDuration(seconds) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Helper: แปลง viewCount → 1.2K, 1.5M
function formatViews(count) {
  if (!count) return "0 views";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M views`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K views`;
  return `${count} views`;
}

function VideoCard({ video }) {
  const {
    _id,
    title,
    thumbnailUrl,
    author,
    viewCount,
    duration,
    createdAt,
    category,
  } = video;

  return (
    <Link to={`/watch/${_id}`} className="group block">
      <div className="flex flex-col gap-3">
        {/* Thumbnail */}
        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200">
          <img
            src={thumbnailUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {/* Duration Badge */}
          {duration && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              {formatDuration(duration)}
            </span>
          )}
        </div>

        {/* Video Info */}
        <div className="flex gap-3">
          {/* Author Avatar */}
          <Link
            to={`/profile/${author?._id}`}
            onClick={(e) => e.stopPropagation()}
          >
            <Avatar className="w-9 h-9 shrink-0 mt-0.5">
              <AvatarImage src={author?.profileImage} alt={author?.name} />
              <AvatarFallback className="bg-red-500 text-white text-xs">
                {author?.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>

          {/* Title + Meta */}
          <div className="flex flex-col gap-1 min-w-0">
            {/* Title */}
            <h3 className="text-sm font-medium leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>

            {/* Author Name */}
            <Link
              to={`/profile/${author?._id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-gray-500 hover:text-gray-800 transition-colors"
            >
              {author?.name}
            </Link>

            {/* Views + Date */}
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span>{formatViews(viewCount)}</span>
              <span>•</span>
              <span>
                {createdAt
                  ? formatDistanceToNow(new Date(createdAt), {
                      addSuffix: true,
                    })
                  : ""}
              </span>
            </div>

            {/* Category Badge */}
            {category && (
              <span className="text-xs text-blue-500 font-medium">
                {category}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default VideoCard;