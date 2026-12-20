import { Link, useParams } from "react-router-dom";
import { useGetPublicProfileQuery } from "@/services/api";
import Heatmap from "@/components/Heatmap";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CommunityProfilePage() {
  const { id = "" } = useParams();
  const { data, isLoading, isError } = useGetPublicProfileQuery(id);

  if (isLoading) return <p className="text-muted-foreground">Yüklənir...</p>;

  if (isError || !data) {
    return (
      <div className="space-y-3">
        <p className="text-destructive">Profil tapılmadı və ya gizlidir.</p>
        <Link to="/community" className="text-primary hover:underline">
          ← İcmaya qayıt
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/community"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← İcmaya qayıt
      </Link>

      <div>
        <h1 className="text-2xl font-bold">{data.name}</h1>
        <p className="text-muted-foreground">
          Qoşulub: {new Date(data.joinedAt).toLocaleDateString("az-AZ")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aktivlik təqvimi (son 120 gün)</CardTitle>
        </CardHeader>
        <CardContent>
          <Heatmap days={data.last120Days} />
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="font-semibold">Vərdişlər</h2>
        {data.habits.length === 0 && (
          <p className="text-muted-foreground">Açıq vərdiş yoxdur.</p>
        )}
        {data.habits.map((h) => (
          <Card
            key={h.id}
            className="border-l-4"
            style={{ borderLeftColor: h.color }}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="text-2xl">{h.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{h.title}</div>
                <div className="flex gap-2 mt-1">
                  <Badge variant="secondary">🔥 {h.currentStreak} gün</Badge>
                  <Badge variant="outline">Rekord: {h.longestStreak}</Badge>
                </div>
              </div>
              <span className="text-sm text-muted-foreground shrink-0">
                {h.doneToday ? "✓ Bu gün edilib" : "Bu gün hələ yox"}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}