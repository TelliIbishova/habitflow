import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetHabitsQuery } from "@/services/api";
import HabitCard from "@/components/HabitCard";
import HabitFormDialog from "@/components/HabitFormDialog";
import TemplatePickerDialog from "@/components/TemplatePickerDialog";
import ProfileSwitch from "@/components/ProfileSwitch";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: habits, isLoading, isError } = useGetHabitsQuery();
  const [createOpen, setCreateOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const doneCount = habits?.filter((h) => h.doneToday).length ?? 0;
  const total = habits?.length ?? 0;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const allDone = total > 0 && doneCount === total;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Salam, {user?.name}! 👋</h1>
          <p className="text-muted-foreground">
            {allDone
              ? "Bu gün bütün vərdişlər tamamlandı. Əla! 🎉"
              : total > 0
              ? "Bu gün üçün vərdişlərini işarələ."
              : "Bu gün üçün vərdiş yoxdur"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setTemplatesOpen(true)}>
            📋 Şablonlardan
          </Button>
          <Button onClick={() => setCreateOpen(true)}>+ Yeni vərdiş</Button>
        </div>
      </div>

      <ProfileSwitch />

      {total > 0 && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Bugünkü irəliləyiş</span>
              <span className="text-muted-foreground">
                {doneCount}/{total} · {percent}%
              </span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading && <p className="text-muted-foreground">Yüklənir...</p>}

      {isError && (
        <p className="text-destructive">Vərdişlər yüklənmədi. Serveri yoxlayın.</p>
      )}

      {habits && habits.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          Hələ vərdişin yoxdur. "Yeni vərdiş" və ya "Şablonlardan" ilə başla.
        </div>
      )}

      <div className="space-y-3">
        {habits?.map((habit) => (
          <HabitCard key={habit.id} habit={habit} />
        ))}
      </div>

      <HabitFormDialog
        key={createOpen ? "create-open" : "create-closed"}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      <TemplatePickerDialog open={templatesOpen} onOpenChange={setTemplatesOpen} />
    </div>
  );
}