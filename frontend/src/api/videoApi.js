import axiosInstance from "./axiosInstance";

export const videoApi = {
  // GET /api/videos
  getAllVideos: (params) =>
    axiosInstance.get("/videos", { params }),

  // GET /api/videos/popular-videos
  getPopularVideos: (params) =>
    axiosInstance.get("/videos/popular-videos", { params }),

  // GET /api/videos/:videoId
  getVideoById: (videoId) =>
    axiosInstance.get(`/videos/${videoId}`),

  // POST /api/videos (multipart/form-data)
  uploadVideo: (formData) =>
    axiosInstance.post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // PUT /api/videos/:videoId/like
  toggleLike: (videoId) =>
    axiosInstance.put(`/videos/${videoId}/like`),

  // PUT /api/videos/:videoId/bookmark
  toggleBookmark: (videoId) =>
    axiosInstance.put(`/videos/${videoId}/bookmark`),

  // PUT /api/videos/:videoId/viewed
  updateVideoAsViewed: (videoId) =>
    axiosInstance.put(`/videos/${videoId}/viewed`),

  // POST /api/videos/:videoId/comment
  addComment: (videoId, content) =>
    axiosInstance.post(`/videos/${videoId}/comment`, { content }),
};