import { useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Camera,
  Edit2,
  Trash2,
  Save,
  X,
  Eye,
  ThumbsUp,
  BookMarked,
  Video,
  AlertTriangle,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Layout from "../components/Layout";
import VideoCard from "../components/VideoCard";
import { userApi } from "../api/userApi";
import { videoApi } from "../api/videoApi";
import useAuthStore from "../store/authStore";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "videos", label: "Videos", icon: Video },
  { key: "saved", label: "Saved", icon: BookMarked },
  { key: "liked", label: "Liked", icon: ThumbsUp },
];

function ProfilePage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: authUser, setUser, clearUser } = useAuthStore();

  const activeTab = searchParams.get("tab") || "videos";
  const isOwner = authUser?._id === id;

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [newProfileImage, setNewProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [editError, setEditError] = useState("");

  // ─── Fetch Auth User (for owner) ────────────────────────────────
  const { data: authUserData } = useQuery({
    queryKey: ["auth-user"],
    queryFn: () => userApi.getAuthenticatedUser().then((r) => r.data),
    enabled: isOwner,
  });

  // ─── Fetch Videos by Author ──────────────────────────────────────
  const { data: videosData, isLoading: videosLoading } = useQuery({
    queryKey: ["user-videos", id],
    queryFn: () =>
      videoApi.getAllVideos({ author: id, limit: 20 }).then((r) => r.data),
    enabled: !!id,
  });

  // ─── Mutation: Update User ────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: (data) => userApi.updateUser(id, data),
    onSuccess: (res) => {
      setUser({ ...authUser, ...res.data.user });
      queryClient.invalidateQueries(["auth-user"]);
      setIsEditing(false);
      setEditError("");
      setNewProfileImage(null);
      setPreviewUrl(null);
    },
    onError: (err) => {
      setEditError(
        err.response?.data?.message || "Update failed. Try again."
      );
    },
  });

  // ─── Mutation: Delete User ────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: () => userApi.deleteUser(id),
    onSuccess: () => {
      clearUser();
      navigate("/");
    },
  });

  // ─── Handlers ─────────────────────────────────────────────────────
  const handleEditStart = () => {
    setEditForm({
      name: authUser?.name || "",
      username: authUser?.username || "",
      email: authUser?.email || "",
      password: "",
    });
    setIsEditing(true);
    setEditError("");
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditError("");
    setNewProfileImage(null);
    setPreviewUrl(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewProfileImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setEditError("");

    const data = new FormData();
    if (editForm.name) data.append("name", editForm.name);
    if (editForm.username) data.append("username", editForm.username);
    if (editForm.email) data.append("email", editForm.email);
    if (editForm.password) data.append("password", editForm.password);
    if (newProfileImage) data.append("profileImage", newProfileImage);

    updateMutation.mutate(data);
  };

  // ─── Derived Data ─────────────────────────────────────────────────
  const profileUser = isOwner
    ? authUserData?.user || authUser
    : authUser;

  const userVideos = videosData?.videos || [];

  const savedVideos = isOwner
    ? (authUserData?.user?.savedVideos || [])
        .map((sv) => sv.videoId)
        .filter(Boolean)
    : [];

  const likedVideos = isOwner
    ? (authUserData?.user?.likedVideos || [])
        .map((lv) => lv.videoId)
        .filter(Boolean)
    : [];

  const totalViews = userVideos.reduce(
    (sum, v) => sum + (v.viewCount || 0),
    0
  );

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        {/* ── Profile Header ────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Avatar */}
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage
                  src={previewUrl || profileUser?.profileImage}
                  alt={profileUser?.name}
                />
                <AvatarFallback className="bg-red-500 text-white text-2xl">
                  {profileUser?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {/* Change Photo Button (edit mode) */}
              {isEditing && (
                <label
                  htmlFor="editProfileImage"
                  className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center cursor-pointer"
                >
                  <Camera className="w-5 h-5 text-white" />
                  <input
                    id="editProfileImage"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 min-w-0">
              {!isEditing ? (
                <>
                  <h1 className="text-xl font-bold truncate">
                    {profileUser?.name}
                  </h1>
                  <p className="text-gray-500 text-sm">
                    @{profileUser?.username}
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {profileUser?.email}
                  </p>
                  {profileUser?.gender && (
                    <Badge variant="outline" className="mt-2 text-xs capitalize">
                      {profileUser.gender}
                    </Badge>
                  )}
                </>
              ) : (
                /* Edit Form */
                <form
                  onSubmit={handleEditSubmit}
                  className="flex flex-col gap-3 w-full max-w-sm"
                >
                  {editError && (
                    <p className="text-red-500 text-xs">{editError}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">Name</Label>
                      <Input
                        value={editForm.name || ""}
                        onChange={(e) =>
                          setEditForm((p) => ({ ...p, name: e.target.value }))
                        }
                        className="h-8 text-sm"
                        disabled={updateMutation.isPending}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Username</Label>
                      <Input
                        value={editForm.username || ""}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            username: e.target.value,
                          }))
                        }
                        className="h-8 text-sm"
                        disabled={updateMutation.isPending}
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Email</Label>
                    <Input
                      type="email"
                      value={editForm.email || ""}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          email: e.target.value,
                        }))
                      }
                      className="h-8 text-sm"
                      disabled={updateMutation.isPending}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">
                      New Password{" "}
                      <span className="text-gray-400">(leave blank to keep)</span>
                    </Label>
                                        <Input
                      type="password"
                      placeholder="New password"
                      value={editForm.password || ""}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          password: e.target.value,
                        }))
                      }
                      className="h-8 text-sm"
                      disabled={updateMutation.isPending}
                    />
                  </div>

                  {/* Edit Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 flex items-center gap-1.5"
                      disabled={updateMutation.isPending}
                    >
                      {updateMutation.isPending ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      Save
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleEditCancel}
                      disabled={updateMutation.isPending}
                      className="flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* Owner Action Buttons (view mode) */}
            {isOwner && !isEditing && (
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEditStart}
                  className="flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Profile
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                  className="flex items-center gap-1.5 border-red-200 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Account
                </Button>
              </div>
            )}
          </div>

          {/* ── Stats Row ──────────────────────────────────── */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
            <StatCard
              icon={<Video className="w-4 h-4 text-blue-500" />}
              label="Videos"
              value={userVideos.length}
            />
            <StatCard
              icon={<Eye className="w-4 h-4 text-green-500" />}
              label="Total Views"
              value={totalViews.toLocaleString()}
            />
            <StatCard
              icon={<ThumbsUp className="w-4 h-4 text-red-500" />}
              label="Total Likes"
              value={userVideos
                .reduce((sum, v) => sum + (v.likes?.length || 0), 0)
                .toLocaleString()}
            />
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────────── */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
          {TABS.map((tab) => {
            // ซ่อน Saved/Liked ถ้าไม่ใช่ owner
            if (!isOwner && tab.key !== "videos") return null;
            return (
              <button
                key={tab.key}
                onClick={() => setSearchParams({ tab: tab.key })}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === tab.key
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {/* Count Badge */}
                <span
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full",
                    activeTab === tab.key
                      ? "bg-gray-100 text-gray-600"
                      : "bg-gray-200 text-gray-500"
                  )}
                >
                  {tab.key === "videos" && userVideos.length}
                  {tab.key === "saved" && savedVideos.length}
                  {tab.key === "liked" && likedVideos.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Tab Content ──────────────────────────────────── */}

        {/* Videos Tab */}
        {activeTab === "videos" && (
          <TabContent
            isLoading={videosLoading}
            isEmpty={userVideos.length === 0}
            emptyMessage={
              isOwner
                ? "You haven't uploaded any videos yet."
                : "This user hasn't uploaded any videos yet."
            }
            emptyAction={
              isOwner && (
                <Button
                  onClick={() => navigate("/upload")}
                  className="bg-red-600 hover:bg-red-700 mt-3"
                  size="sm"
                >
                  Upload Your First Video
                </Button>
              )
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {userVideos.map((video) => (
                <VideoCard key={video._id} video={video} />
              ))}
            </div>
          </TabContent>
        )}

        {/* Saved Tab */}
        {activeTab === "saved" && isOwner && (
          <TabContent
            isEmpty={savedVideos.length === 0}
            emptyMessage="You haven't saved any videos yet."
            emptyAction={
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                size="sm"
                className="mt-3"
              >
                Browse Videos
              </Button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {savedVideos.map((video) =>
                video?._id ? (
                  <VideoCard key={video._id} video={video} />
                ) : null
              )}
            </div>
          </TabContent>
        )}

        {/* Liked Tab */}
        {activeTab === "liked" && isOwner && (
          <TabContent
            isEmpty={likedVideos.length === 0}
            emptyMessage="You haven't liked any videos yet."
            emptyAction={
              <Button
                onClick={() => navigate("/")}
                variant="outline"
                size="sm"
                className="mt-3"
              >
                Browse Videos
              </Button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {likedVideos.map((video) =>
                video?._id ? (
                  <VideoCard key={video._id} video={video} />
                ) : null
              )}
            </div>
          </TabContent>
        )}
      </div>

      {/* ── Delete Account Dialog ─────────────────────────── */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Delete Account
            </DialogTitle>
          </DialogHeader>

          <div className="py-2">
            <p className="text-sm text-gray-700 leading-relaxed">
              Are you sure you want to delete your account? This will
              permanently delete:
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                Your profile and account data
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                All {userVideos.length} of your uploaded videos
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                All your saved and liked videos
              </li>
            </ul>
            <p className="mt-3 text-sm font-semibold text-red-600">
              This action cannot be undone.
            </p>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteMutation.isPending}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Deleting...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

// ── Helper Components ────────────────────────────────────────────────

function StatCard({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-1 p-3 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <span className="text-lg font-bold text-gray-800">{value}</span>
    </div>
  );
}

function TabContent({
  isLoading = false,
  isEmpty,
  emptyMessage,
  emptyAction,
  children,
}) {
  // Loading State
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-video bg-gray-200 rounded-xl" />
            <div className="flex gap-2">
              <div className="w-9 h-9 bg-gray-200 rounded-full shrink-0" />
              <div className="flex flex-col gap-2 flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty State
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Video className="w-7 h-7 text-gray-300" />
        </div>
        <p className="text-base font-medium text-gray-500">{emptyMessage}</p>
        {emptyAction}
      </div>
    );
  }

  return <>{children}</>;
}

export default ProfilePage;