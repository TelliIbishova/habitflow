import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetHabitsQuery } from "@/services/api";
import HabitCard from "@/components/HabitCard";
import HabitFormDialog from "@/components/HabitFormDialog";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: habits, isLoading, isError } = useGetHabitsQuery();
  const [createOpen, setCreateOpen] = useState(false);

  const doneCount = habits?.filter((h) => h.doneToday).length ?? 0;
  const total = habits?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Salam, {user?.name}!</h1>
          <p className="text-gray-600">
            {total > 0
              ? `Bu gün ${doneCount}/${total} vərdiş tamamlandı`
              : "Bu gün üçün vərdiş yoxdur"}
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Yeni vərdiş</Button>
      </div>

      {isLoading && <p className="text-gray-500">Yüklənir...</p>}

      {isError && (
        <p className="text-red-600">Vərdişlər yüklənmədi. Serveri yoxlayın.</p>
      )}

      {habits && habits.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg text-gray-500">
          Hələ vərdişin yoxdur. "Yeni vərdiş" düyməsi ilə ilk vərdişini əlavə et.
        </div>
      )}

      <div className="space-y-3">
        {habits?.map((habit) => (
          <HabitCard key={habit.id} habit={habit} />
        ))}
      </div>

      <HabitFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}