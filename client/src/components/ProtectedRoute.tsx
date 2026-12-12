import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";

interface Props {
  adminOnly?: boolean;
}

export default function ProtectedRoute({ adminOnly = false }: Props) {
  const { token, user } = useSelector((state: RootState) => state.auth);

  // Giriş etməyibsə Login-ə göndər
  if (!token) return <Navigate to="/login" replace />;

  // Admin səhifəsidir, amma istifadəçi admin deyil
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}