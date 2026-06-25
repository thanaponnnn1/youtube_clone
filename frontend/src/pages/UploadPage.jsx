import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Upload,
  Film,
  Image,
  X,
  Tag,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import Layout from "../components/Layout";
import { videoApi } from "../api/videoApi";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "Music",
  "Gaming",
  "News",
  "Sports",
  "Education",
  "Entertainment",
  "Technology",
  "Travel",
  "Food",
  "Other",
];

function UploadPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
  });

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  const videoInputRef = useRef(null);
  const thumbnailInputRef = useRef(null);

  // ─── Mutation ────────────────────────────────────────────────────
  const uploadMutation = useMutation({
    mutationFn: (data) => videoApi.uploadVideo(data),
    onSuccess: (res) => {
      navigate(`/watch/${res.data.video._id}`);
    },
    onError: (err) => {
      setError(
        err.response?.data?.message || "Upload failed. Please try again."
      );
      setUploadProgress(0);
    },
  });

  // ─── Handlers ────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate video
    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      setError("Video must be less than 500MB.");
      return;
    }

    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Thumbnail must be less than 10MB.");
      return;
    }

    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleAddTag = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (newTag && !tags.includes(newTag) && tags.length < 10) {
        setTags((prev) => [...prev, newTag]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { title, category } = formData;

    // Validation
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!category) {
      setError("Please select a category.");
      return;
    }
    if (!videoFile) {
      setError("Please select a video file.");
      return;
    }
    if (!thumbnailFile) {
      setError("Please select a thumbnail image.");
      return;
    }

    // Build FormData
    const data = new FormData();
    data.append("title", title.trim());
    data.append("description", formData.description.trim());
    data.append("category", category);
    data.append("videoFile", videoFile);
    data.append("thumbnailImage", thumbnailFile);
    if (tags.length > 0) {
      data.append("tags", JSON.stringify(tags));
    }

    // Simulate progress (real progress ต้องใช้ axios onUploadProgress)
    setUploadProgress(10);
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    uploadMutation.mutate(data, {
      onSettled: () => {
        clearInterval(progressInterval);
        setUploadProgress(100);
      },
    });
  };

  const isUploading = uploadMutation.isPending;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <Upload className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Upload Video</h1>
            <p className="text-sm text-gray-500">
              Share your video with the world
            </p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-red-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* ── File Upload Area ────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Video Upload */}
            <div
              onClick={() => !isUploading && videoInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
                videoFile
                  ? "border-green-400 bg-green-50"
                  : "border-gray-300 hover:border-red-400 hover:bg-red-50"
              )}
            >
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleVideoChange}
                disabled={isUploading}
              />
              {videoFile ? (
                <div className="flex flex-col items-center gap-2">
                  <Film className="w-8 h-8 text-green-500" />
                  <p className="text-sm font-medium text-green-700 break-all">
                    {videoFile.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                  {/* Video Preview */}
                  {videoPreview && (
                    <video
                      src={videoPreview}
                      className="w-full aspect-video rounded-lg mt-2"
                      controls
                    />
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Film className="w-8 h-8 text-gray-400" />
                  <p className="text-sm font-medium text-gray-600">
                    Click to select video
                  </p>
                  <p className="text-xs text-gray-400">
                    MP4, MOV, AVI up to 500MB
                  </p>
                </div>
              )}
            </div>

            {/* Thumbnail Upload */}
            <div
              onClick={() =>
                !isUploading && thumbnailInputRef.current?.click()
              }
              className={cn(
                "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
                thumbnailFile
                  ? "border-green-400 bg-green-50"
                  : "border-gray-300 hover:border-red-400 hover:bg-red-50"
              )}
            >
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleThumbnailChange}
                disabled={isUploading}
              />
              {thumbnailPreview ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="w-full aspect-video object-cover rounded-lg"
                  />
                  <p className="text-xs text-gray-400">
                    {thumbnailFile?.name}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Image className="w-8 h-8 text-gray-400" />
                  <p className="text-sm font-medium text-gray-600">
                    Click to select thumbnail
                  </p>
                  <p className="text-xs text-gray-400">
                    JPG, PNG up to 10MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── Video Details ────────────────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4">
            <h2 className="font-semibold text-gray-800">Video Details</h2>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                name="title"
                placeholder="Enter video title"
                value={formData.title}
                onChange={handleChange}
                disabled={isUploading}
                maxLength={100}
              />
              <p className="text-xs text-gray-400 text-right">
                {formData.title.length}/100
              </p>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your video..."
                value={formData.description}
                onChange={handleChange}
                disabled={isUploading}
                rows={4}
                className="resize-none"
                maxLength={2000}
              />
              <p className="text-xs text-gray-400 text-right">
                {formData.description.length}/2000
              </p>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="category">
                Category <span className="text-red-500">*</span>
              </Label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={isUploading}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tags">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Tags
                  <span className="text-gray-400 font-normal text-xs">
                    (Press Enter or comma to add)
                  </span>
                </div>
              </Label>

              {/* Tag Input */}
              <Input
                id="tags"
                placeholder="Add tags..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                disabled={isUploading || tags.length >= 10}
              />

              {/* Tag List */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-0.5 hover:text-red-500 transition-colors"
                        disabled={isUploading}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-400">
                {tags.length}/10 tags
              </p>
            </div>
          </div>

          {/* ── Submit Buttons ───────────────────────────────── */}
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/")}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
              className="bg-red-600 hover:bg-red-700 min-w-32"
            >
              {isUploading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload Video
                </div>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default UploadPage;