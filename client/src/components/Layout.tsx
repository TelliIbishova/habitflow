import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { logout } from "@/features/auth/authSlice";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium px-2 py-1 rounded-md ${
    isActive ? "bg-gray-100 text-black" : "text-gray-600 hover:text-black"
  }`;

export default function Layout() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    // Əvvəlki istifadəçinin cache-dəki məlumatını təmizlə
    dispatch(api.util.resetApiState());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-lg font-bold">
              🔥 HabitFlow
            </Link>
            <nav className="flex items-center gap-1">
              <NavLink to="/dashboard" className={navClass}>
                Vərdişlər
              </NavLink>
              <NavLink to="/statistics" className={navClass}>
                Statistika
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === "admin" && (
              <Link to="/admin" className="text-sm font-medium underline">
                Admin panel
              </Link>
            )}
            <span className="text-sm text-gray-600 hidden sm:inline">
              {user?.name}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Çıxış
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}