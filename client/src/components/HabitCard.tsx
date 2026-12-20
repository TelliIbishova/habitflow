import { useState } from "react";
import { toast } from "sonner";
import {
  useCheckHabitMutation,
  useDeleteHabitMutation,
  useUpdateHabitMutation,
  type Habit,
} from "@/services/api";
import { CATEGORY_ICONS } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import HabitFormDialog from "@/components/HabitFormDialog";

interface Props {
  habit: Habit;
}

export default function HabitCard({ habit }: Props) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [checkHabit, { isLoading: checking }] = useCheckHabitMutation();
  const [deleteHabit, { isLoading: deleting }] = useDeleteHabitMutation();
  const [updateHabit] = useUpdateHabitMutation();

  const handleCheck = async () => {
    try {
      await checkHabit(habit.id).unwrap();
    } catch {
      toast.error("Əməliyyat alınmadı. Yenidən cəhd edin.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteHabit(habit.id).unwrap();
      toast.success("Vərdiş silindi");
      setDeleteOpen(false);
    } catch {
      toast.error("Silinmədi. Yenidən cəhd edin.");
    }
  };

  const handleArchive = async () => {
    try {
      await updateHabit({ id: habit.id, title: habit.title, isArchived: true }).unwrap();
      toast.success("Vərdiş arxivləndi");
    } catch {
      toast.error("Arxivlənmədi. Yenidən cəhd edin.");
    }
  };

  return (
    <>
      <Card
        className={`border-l-4 transition-all hover:shadow-md ${
          habit.doneToday ? "bg-primary/5" : ""
        }`}
        style={{ borderLeftColor: habit.color }}
      >
        <CardContent className="flex items-center gap-4 p-4">
          <div
            className="text-3xl w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: habit.color + "22" }}
          >
            {habit.icon}
          </div>

          <div className="flex-1 min-w-0">
            <h3
              className={`font-semibold truncate ${
                habit.doneToday ? "text-muted-foreground line-through" : ""
              }`}
            >
              {habit.title}
            </h3>
            {habit.description && (
              <p className="text-sm text-muted-foreground truncate">
                {habit.description}
              </p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant={habit.currentStreak > 0 ? "default" : "secondary"}>
                🔥 {habit.currentStreak} gün
              </Badge>
              <Badge variant="outline">
                {CATEGORY_ICONS[habit.category] ?? "✨"} {habit.category}
              </Badge>
              <Badge variant="outline">Rekord: {habit.longestStreak}</Badge>
              {habit.isPrivate && <Badge variant="outline">🔒 Xüsusi</Badge>}
            </div>
          </div>

          <div className="flex flex-col gap-2 items-end">
            <Button
              onClick={handleCheck}
              disabled={checking}
              variant={habit.doneToday ? "default" : "outline"}
            >
              {habit.doneToday ? "✓ Edildi" : "Etdim"}
            </Button>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
                ✏️
              </Button>
              <Button variant="ghost" size="sm" onClick={handleArchive} title="Arxivlə">
                📦
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
                🗑️
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <HabitFormDialog
        key={editOpen ? "open" : "closed"}
        open={editOpen}
        onOpenChange={setEditOpen}
        habit={habit}
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vərdişi sil?</DialogTitle>
            <DialogDescription>
              "{habit.title}" və bütün işarələri həmişəlik silinəcək. Bu əməliyyat
              geri qaytarılmır.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Ləğv et
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Silinir..." : "Sil"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}