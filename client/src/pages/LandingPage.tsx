import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";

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

const demo = [
  { icon: "💧", title: "Gündə 2 litr su iç", streak: 12, done: true },
  { icon: "📚", title: "20 dəqiqə kitab oxu", streak: 5, done: true },
  { icon: "🏃", title: "Səhər qaçışı", streak: 3, done: false },
];

export default function LandingPage() {
  const { token, user } = useSelector((state: RootState) => state.auth);

  if (token) {
    return (
      <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Fon qradiyenti */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-primary/20 via-primary/5 to-transparent" />

      <header className="relative max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <span className="text-lg font-bold">
          🔥 Habit<span className="text-primary">Flow</span>
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" asChild>
            <Link to="/login">Daxil ol</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Qeydiyyat</Link>
          </Button>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-4">
        <section className="grid lg:grid-cols-2 gap-10 items-center py-14 sm:py-20">
          <div className="space-y-6 text-center lg:text-left">
            <span className="inline-block rounded-full bg-primary/10 text-primary text-sm font-medium px-3 py-1">
              Vərdiş izləyici
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              Yaxşı vərdişləri hər gün{" "}
              <span className="text-primary">möhkəmləndir</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto lg:mx-0">
              HabitFlow gündəlik vərdişlərini izləməyə, streak toplamağa və
              irəliləyişini diaqramlarda görməyə kömək edir.
            </p>
            <div className="flex justify-center lg:justify-start gap-3">
              <Button size="lg" asChild>
                <Link to="/register">Pulsuz başla</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">Daxil ol</Link>
              </Button>
            </div>
          </div>

          {/* Önizləmə kartı */}
          <Card className="shadow-xl">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Bu gün</span>
                <span className="text-sm text-muted-foreground">2/3 tamamlandı</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-primary" />
              </div>
              {demo.map((d) => (
                <div
                  key={d.title}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <span className="text-2xl">{d.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{d.title}</div>
                    <div className="text-xs text-muted-foreground">
                      🔥 {d.streak} gün
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                      d.done
                        ? "bg-primary text-primary-foreground"
                        : "border text-muted-foreground"
                    }`}
                  >
                    {d.done ? "✓ Edildi" : "Etdim"}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid sm:grid-cols-3 gap-4 pb-16">
          {features.map((f) => (
            <Card key={f.title} className="transition-shadow hover:shadow-lg">
              <CardContent className="p-6 space-y-2">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.text}</p>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>

      <footer className="relative text-center text-sm text-muted-foreground pb-8">
        © 2026 HabitFlow
      </footer>
    </div>
  );
}