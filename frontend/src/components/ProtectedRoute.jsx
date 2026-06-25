import { Navigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

// คอมโพเนนต์ป้องกัน Route สำหรับหน้าที่ต้อง Log in ก่อนเท่านั้น
const ProtectedRoute = ({ children }) => {
  const { user, isLoadingAuth } = useAuthStore();

  // หากกำลังตรวจสอบสถานะการ Login ให้รอจนกว่าจะเสร็จ
  if (isLoadingAuth) {
    return null; 
  }

  // หากไม่มีข้อมูล user (ไม่ได้ Login) ให้ Redirect ไปที่หน้า /login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;