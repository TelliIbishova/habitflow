import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: "✅",
    title: "Gündəlik vərdişlər",
    text: "Vərdişlərini yarat, hər gün bir kliklə işarələ.",
  },
  {
    icon: "🔥",
    title: "Streak izləmə",
    text: "Ardıcıl günlərini və rekordunu gör, motivasiyanı qoru.",
  },
  {
    icon: "📊",
    title: "Statistika",
    text: "Son 30 günün diaqramları ilə irəliləyişini izlə.",
  },
];

export default function LandingPage() {
  const { token, user } = useSelector((state: RootState) => state.auth);

  // Giriş etmiş istifadəçi birbaşa öz səhifəsinə keçsin
  if (token) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <span className="text-lg font-bold">🔥 HabitFlow</span>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/login">Daxil ol</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Qeydiyyat</Link>
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4">
        <section className="text-center py-16 sm:py-24 space-y-6">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Yaxşı vərdişləri
            <br />
            hər gün möhkəmləndir
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto text-lg">
            HabitFlow gündəlik vərdişlərini izləməyə, streak toplamağa və
            irəliləyişini diaqramlarda görməyə kömək edir.
          </p>
          <div className="flex justify-center gap-3">
            <Button size="lg" asChild>
              <Link to="/register">Pulsuz başla</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">Daxil ol</Link>
            </Button>
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-4 pb-16">
          {features.map((f) => (
            <Card key={f.title}>
              <CardContent className="p-6 space-y-2">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.text}</p>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>

      <footer className="text-center text-sm text-gray-500 pb-8">
        © 2026 HabitFlow
      </footer>
    </div>
  );
}