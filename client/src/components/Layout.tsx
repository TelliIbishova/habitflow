import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { logout } from "@/features/auth/authSlice";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
    isActive
      ? "bg-primary/10 text-primary"
      : "text-muted-foreground hover:text-foreground hover:bg-muted"
  }`;

export default function Layout() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(api.util.resetApiState());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/dashboard" className="text-lg font-bold shrink-0">
              🔥 Habit<span className="text-primary">Flow</span>
            </Link>
            <nav className="flex items-center gap-1 overflow-x-auto">
              <NavLink to="/dashboard" className={navClass}>
                Vərdişlər
              </NavLink>
              <NavLink to="/statistics" className={navClass}>
                Statistika
              </NavLink>
              <NavLink to="/community" className={navClass}>
                İcma
              </NavLink>
              {user?.role === "admin" && (
                <NavLink to="/admin" className={navClass}>
                  Admin panel
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.name}
            </span>
            <ThemeToggle />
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