import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Upload, Bell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useAuthStore from "../store/authStore";
import { userApi } from "../api/userApi";

function Navbar({ onMenuClick }) {
  const { user, isAuthenticated, clearUser } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    try {
      await userApi.logout();
      clearUser();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-14">
      <div className="flex items-center justify-between px-4 h-full gap-4">

        {/* Left: Logo + Menu */}
        <div className="flex items-center gap-4 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
          >
            <Menu className="w-5 h-5" />
          </Button>

          <Link to="/" className="flex items-center gap-1">
            {/* YouTube-style Logo */}
            <div className="bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">
              ▶
            </div>
            <span className="font-bold text-lg hidden sm:block">
              ThanaponTube
            </span>
          </Link>
        </div>

        {/* Center: Search Bar */}
        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 flex-1 max-w-xl"
        >
          <div className="flex flex-1 border border-gray-300 rounded-full overflow-hidden">
            <Input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            <Button
              type="submit"
              variant="ghost"
              className="rounded-none border-l border-gray-300 px-4"
            >
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              {/* Upload Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/upload")}
                title="Upload Video"
              >
                <Upload className="w-5 h-5" />
              </Button>

              {/* Notification */}
              <Button variant="ghost" size="icon">
                <Bell className="w-5 h-5" />
              </Button>

              {/* User Avatar Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="w-8 h-8 cursor-pointer">
                    <AvatarImage
                      src={user?.profileImage}
                      alt={user?.name}
                    />
                    <AvatarFallback className="bg-red-500 text-white text-sm">
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-48">
                  {/* User Info */}
                  <div className="px-3 py-2">
                    <p className="font-medium text-sm">{user?.name}</p>
                    <p className="text-xs text-gray-500">@{user?.username}</p>
                  </div>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() => navigate(`/profile/${user?._id}`)}
                  >
                    Your Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => navigate(`/profile/${user?._id}?tab=saved`)}
                  >
                    Saved Videos
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => navigate(`/profile/${user?._id}?tab=liked`)}
                  >
                    Liked Videos
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-500 focus:text-red-500"
                  >
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={() => navigate("/login")}
              className="border-blue-500 text-blue-500 hover:bg-blue-50"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;