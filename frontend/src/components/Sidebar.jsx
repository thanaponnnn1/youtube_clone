import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Flame,
  BookMarked,
  ThumbsUp,
  Upload,
  User,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import useAuthStore from "../store/authStore";

// รายการ menu ใน Sidebar
const publicMenuItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Flame, label: "Popular", path: "/?sort=popularity" },
];

const privateMenuItems = [
  { icon: BookMarked, label: "Saved", path: null, tab: "saved" },
  { icon: ThumbsUp, label: "Liked", path: null, tab: "liked" },
];

function Sidebar({ isOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const handlePrivateNav = (tab) => {
    if (isAuthenticated && user?._id) {
      navigate(`/profile/${user._id}?tab=${tab}`);
    } else {
      navigate("/login");
    }
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-14 h-[calc(100vh-3.5rem)] bg-white z-40",
          "transition-all duration-300 overflow-y-auto overflow-x-hidden",
          "border-r border-gray-100",
          isOpen ? "w-56" : "w-16"
        )}
      >
        <nav className="py-2">
          {/* Public Menu */}
          {publicMenuItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-lg mx-2",
                "hover:bg-gray-100 transition-colors",
                location.pathname === item.path.split("?")[0] &&
                  "bg-gray-100 font-medium"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isOpen && (
                <span className="text-sm whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </Link>
          ))}

          {/* Divider */}
          <div className="my-2 border-t border-gray-200 mx-2" />

          {/* Private Menu */}
          {privateMenuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handlePrivateNav(item.tab)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-lg mx-2",
                "hover:bg-gray-100 transition-colors text-left",
                "w-[calc(100%-16px)]"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isOpen && (
                <span className="text-sm whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </button>
          ))}

          {/* Divider */}
          <div className="my-2 border-t border-gray-200 mx-2" />

          {/* Auth Menu */}
          {isAuthenticated ? (
            <>
              <button
                onClick={() => navigate(`/profile/${user?._id}`)}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-lg mx-2 hover:bg-gray-100 transition-colors w-[calc(100%-16px)]"
              >
                <User className="w-5 h-5 shrink-0" />
                {isOpen && (
                  <span className="text-sm whitespace-nowrap">
                    Your Profile
                  </span>
                )}
              </button>

              <button
                onClick={() => navigate("/upload")}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-lg mx-2 hover:bg-gray-100 transition-colors w-[calc(100%-16px)]"
              >
                <Upload className="w-5 h-5 shrink-0" />
                {isOpen && (
                  <span className="text-sm whitespace-nowrap">
                    Upload Video
                  </span>
                )}
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-4 px-4 py-3 rounded-lg mx-2 hover:bg-gray-100 transition-colors"
            >
              <User className="w-5 h-5 shrink-0" />
              {isOpen && (
                <span className="text-sm whitespace-nowrap">Sign In</span>
              )}
            </Link>
          )}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;