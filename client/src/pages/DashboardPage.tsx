import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "@/app/store";
import { logout } from "@/features/auth/authSlice";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl font-bold">Salam, {user?.name}!</h1>
      <p className="text-gray-600">
        {user?.email} · rol: {user?.role}
      </p>
      <Button onClick={handleLogout} variant="outline">
        Çıxış
      </Button>
    </div>
  );
}