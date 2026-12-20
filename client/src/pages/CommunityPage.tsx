import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetLeaderboardQuery, type LeaderboardRow } from "@/services/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type SortKey = "bestStreak" | "weekCount" | "totalDone";

const sorts: { key: SortKey; label: string }[] = [
  { key: "bestStreak", label: "🔥 Streak" },
  { key: "weekCount", label: "📅 Bu həftə" },
  { key: "totalDone", label: "✅ Ümumi" },
];

const medals = ["🥇", "🥈", "🥉"];

export default function CommunityPage() {
  const { data, isLoading, isError } = useGetLeaderboardQuery();
  const [sortKey, setSortKey] = useState<SortKey>("bestStreak");

  const rows: LeaderboardRow[] = [...(data ?? [])].sort(
    (a, b) => b[sortKey] - a[sortKey] || b.totalDone - a.totalDone
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">İcma</h1>
        <p className="text-muted-foreground">
          Profilini açan istifadəçilərin irəliləyişi. Öz profilini Vərdişlər
          səhifəsindəki açarla açıb siyahıya qoşula bilərsən.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {sorts.map((s) => (
          <button
            key={s.key}
            onClick={() => setSortKey(s.key)}
            className={`text-sm font-medium px-3 py-1.5 rounded-md border transition-colors ${
              sortKey === s.key
                ? "bg-primary text-primary-foreground border-primary"
                : "hover:bg-muted"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-muted-foreground">Yüklənir...</p>}
      {isError && (
        <p className="text-destructive">İcma yüklənmədi. Serveri yoxlayın.</p>
      )}

      {data && rows.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          Hələ heç kim profilini açmayıb. İlk sən ol!
        </div>
      )}

      <div className="space-y-2">
        {rows.map((r, i) => (
          <Link key={r.id} to={`/community/${r.id}`} className="block">
            <Card
              className={`transition-shadow hover:shadow-md ${
                r.isMe ? "border-primary" : ""
              }`}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-8 text-center text-xl font-bold shrink-0">
                  {medals[i] ?? i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">
                    {r.name}
                    {r.isMe && (
                      <Badge variant="secondary" className="ml-2">
                        Sən
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Bu gün {r.doneToday}/{r.habitCount} vərdiş
                  </div>
                </div>
                <div className="text-right text-sm shrink-0">
                  <div className="font-semibold">🔥 {r.bestStreak} gün</div>
                  <div className="text-muted-foreground">
                    həftə: {r.weekCount} · ümumi: {r.totalDone}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}