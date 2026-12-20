interface Day {
  date: string;
  count: number;
}

interface Props {
  days: Day[];
}

// Hər günün rəngi: 0 = boş, çox işarə = tünd
const levelClass = (count: number, max: number) => {
  if (count === 0) return "bg-muted";
  const ratio = count / Math.max(max, 1);
  if (ratio <= 0.25) return "bg-primary/30";
  if (ratio <= 0.5) return "bg-primary/55";
  if (ratio <= 0.75) return "bg-primary/80";
  return "bg-primary";
};

export default function Heatmap({ days }: Props) {
  const max = Math.max(0, ...days.map((d) => d.count));

  // Sütunlar həftələrdir (Bazar ertəsi başlayır)
  const first = new Date(days[0].date + "T00:00:00Z");
  const offset = (first.getUTCDay() + 6) % 7; // Bazar ertəsi = 0
  const cells: (Day | null)[] = [...Array(offset).fill(null), ...days];

  const weeks: (Day | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-1 w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((d, di) =>
                d ? (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.count} vərdiş`}
                    className={`h-3.5 w-3.5 rounded-sm ${levelClass(d.count, max)}`}
                  />
                ) : (
                  <div key={`e-${di}`} className="h-3.5 w-3.5" />
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        <span>Az</span>
        <div className="h-3 w-3 rounded-sm bg-muted" />
        <div className="h-3 w-3 rounded-sm bg-primary/30" />
        <div className="h-3 w-3 rounded-sm bg-primary/55" />
        <div className="h-3 w-3 rounded-sm bg-primary/80" />
        <div className="h-3 w-3 rounded-sm bg-primary" />
        <span>Çox</span>
      </div>
    </div>
  );
}