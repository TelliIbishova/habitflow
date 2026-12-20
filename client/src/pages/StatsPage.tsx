import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGetHabitsQuery, useGetStatsQuery } from "@/services/api";
import Heatmap from "@/components/Heatmap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
};

export default function StatsPage() {
  const { data: stats, isLoading: statsLoading } = useGetStatsQuery();
  const { data: habits, isLoading: habitsLoading } = useGetHabitsQuery();

  if (statsLoading || habitsLoading) {
    return <p className="text-muted-foreground">Yüklənir...</p>;
  }

  if (!stats || !habits) {
    return (
      <p className="text-destructive">Statistika yüklənmədi. Serveri yoxlayın.</p>
    );
  }

  const doneToday = habits.filter((h) => h.doneToday).length;
  const bestStreak = Math.max(0, ...habits.map((h) => h.longestStreak));

  const summary = [
    { label: "Aktiv vərdiş", value: stats.habitCount, icon: "🎯" },
    { label: "Ümumi işarə", value: stats.totalLogs, icon: "✅" },
    { label: "Ən uzun streak", value: `${bestStreak} gün`, icon: "🔥" },
    { label: "Bu gün tamamlanan", value: `${doneToday}/${habits.length}`, icon: "📅" },
  ];

  // Diaqramda tarix "12-11" formatında görünsün
  const dailyData = stats.last30Days.map((d) => ({
    date: d.date.slice(5),
    count: d.count,
  }));

  const habitData = habits.map((h) => ({
    name: h.title.length > 14 ? h.title.slice(0, 14) + "…" : h.title,
    total: h.totalDone,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Statistika</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summary.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="text-2xl">{s.icon}</div>
              <div className="text-2xl font-bold mt-1">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aktivlik təqvimi (son 120 gün)</CardTitle>
        </CardHeader>
        <CardContent>
          <Heatmap days={stats.last120Days} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Son 30 gün</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.totalLogs === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Hələ işarə yoxdur. Dashboard-da "Etdim" düyməsinə basıb başla.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    strokeOpacity={0.15}
                  />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [value, "Tamamlanan vərdiş"]}
                    labelFormatter={(label) => `Tarix: ${label}`}
                  />
                  <Bar dataKey="count" fill="#729E58" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vərdişlər üzrə ümumi işarə sayı</CardTitle>
        </CardHeader>
        <CardContent>
          {habits.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Hələ vərdişin yoxdur.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    strokeOpacity={0.15}
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [value, "Dəfə işarələnib"]}
                  />
                  <Bar dataKey="total" fill="#729E58" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}