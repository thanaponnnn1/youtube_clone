import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { cn } from "@/lib/utils";

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <Navbar onMenuClick={() => setSidebarOpen((prev) => !prev)} />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <main
        className={cn(
          "pt-14 transition-all duration-300 min-h-screen bg-gray-50",
          sidebarOpen ? "ml-56" : "ml-16"
        )}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

export default Layout;