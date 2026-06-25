import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Flame, TrendingUp } from "lucide-react";
import Layout from "../components/Layout";
import VideoCard from "../components/VideoCard";
import { videoApi } from "../api/videoApi";
import { cn } from "@/lib/utils";

// Category filter list
const CATEGORIES = [
  "All",
  "Music",
  "Gaming",
  "News",
  "Sports",
  "Education",
  "Entertainment",
  "Technology",
  "Travel",
  "Food",
];

function HomePage() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const sortParam = searchParams.get("sort") || "";

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [firstQueryTime] = useState(new Date().toISOString());
  const [page, setPage] = useState(1);
  const [allVideos, setAllVideos] = useState([]);

  // Reset เมื่อ search หรือ category เปลี่ยน
  useEffect(() => {
    setPage(1);
    setAllVideos([]);
  }, [search, selectedCategory, sortParam]);

  // ─── Fetch Popular Videos ───────────────────────────────────────
  const { data: popularData } = useQuery({
    queryKey: ["popular-videos"],
    queryFn: () =>
      videoApi.getPopularVideos({ limit: 6 }).then((r) => r.data),
    staleTime: 1000 * 60 * 5,
  });

  // ─── Fetch All Videos ───────────────────────────────────────────
  const { data: videosData, isFetching } = useQuery({
    queryKey: ["videos", page, search, selectedCategory, sortParam, firstQueryTime],
    queryFn: () =>
      videoApi
        .getAllVideos({
          page,
          limit: 8,
          firstQueryTime,
          search: search || undefined,
          category: selectedCategory !== "All" ? selectedCategory : undefined,
          sort: sortParam || undefined,
        })
        .then((r) => r.data),
    keepPreviousData: true,
  });

  // Accumulate videos สำหรับ infinite scroll style
  useEffect(() => {
    if (videosData?.videos) {
      if (page === 1) {
        setAllVideos(videosData.videos);
      } else {
        setAllVideos((prev) => [...prev, ...videosData.videos]);
      }
    }
  }, [videosData]);

  const hasMore = videosData ? page < videosData.totalPages : false;

  return (
    <Layout>
      {/* ── Category Filter Bar ────────────────────────────── */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors shrink-0",
              selectedCategory === cat
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── Search Result Header ───────────────────────────── */}
      {search && (
        <div className="mb-4">
          <p className="text-gray-600 text-sm">
            Search results for{" "}
            <span className="font-semibold text-gray-900">"{search}"</span>
          </p>
        </div>
      )}

      {/* ── Popular Videos Section ─────────────────────────── */}
      {!search && !sortParam && selectedCategory === "All" && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold">Popular Right Now</h2>
          </div>

          {popularData?.videos?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {popularData.videos.map((video) => (
                <VideoCard key={video._id} video={video} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No popular videos yet.</p>
          )}

          <div className="border-b border-gray-200 mt-8 mb-6" />
        </section>
      )}

      {/* ── All Videos Section ─────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-bold">
            {sortParam === "popularity"
              ? "Most Popular"
              : search
              ? "Search Results"
              : "Latest Videos"}
          </h2>
        </div>

        {/* Video Grid */}
        {allVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {allVideos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        ) : !isFetching ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg">No videos found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        ) : null}

        {/* Loading Skeleton */}
        {isFetching && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {hasMore && !isFetching && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => setPage((prev) => prev + 1)}
              className="px-6 py-2 border border-gray-300 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              Load More
            </button>
          </div>
        )}
      </section>
    </Layout>
  );
}

// ── Skeleton Component ─────────────────────────────────────────────
function VideoCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 animate-pulse">
      <div className="aspect-video rounded-xl bg-gray-200" />
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full bg-gray-200 shrink-0" />
        <div className="flex flex-col gap-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
          <div className="h-3 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  );
}

export default HomePage;