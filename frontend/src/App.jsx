import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { userApi } from "./api/userApi";
import useAuthStore from "./store/authStore";

// Pages
import HomePage from "./pages/HomePage";
import VideoPage from "./pages/VideoPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import UploadPage from "./pages/UploadPage";
import ProfilePage from "./pages/ProfilePage";

// Components - อิมพอร์ต ProtectedRoute เข้ามาใช้งาน
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const { user, setUser, clearUser, setLoadingAuth, isLoadingAuth } = useAuthStore();

  // ตรวจสอบ session ทุกครั้งที่ app โหลด
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoadingAuth(true); // เริ่มต้นเช็ค Auth ให้เปลี่ยน Loading เป็น true
        const res = await userApi.getAuthenticatedUser();
        setUser(res.data.user);
      } catch (err) {
        // หากได้ 401 Unauthorized ให้เคลียร์ค่า user ใน store
        clearUser();
      } finally {
        setLoadingAuth(false); // เช็คเสร็จสิ้นไม่ว่าจะผ่านหรือไม่ก็ตาม
      }
    };
    checkAuth();
  }, [setUser, clearUser, setLoadingAuth]);

  // แสดง loading ขณะตรวจสอบ auth ป้องกันปัญหากด Refresh แล้วถูกเด้งไปหน้า Login
  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/watch/:videoId" element={<VideoPage />} />
        
        {/* Guest Routes - ถ้า Login อยู่แล้ว ไม่ให้เข้าหน้า Login/Signup และจะส่งกลับไปหน้าแรก */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" replace /> : <LoginPage />} 
        />
        <Route 
          path="/signup" 
          element={user ? <Navigate to="/" replace /> : <SignupPage />} 
        />

        {/* Protected Routes - หากไม่ได้ Login จะถูกบังคับย้ายไปหน้า /login อัตโนมัติ */}
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <UploadPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:id"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;