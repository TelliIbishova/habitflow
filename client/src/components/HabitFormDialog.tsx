import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateHabitMutation,
  useUpdateHabitMutation,
  type Habit,
} from "@/services/api";
import { CATEGORIES, CATEGORY_ICONS } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const ICONS = ["⭐", "💧", "📚", "🏃", "🧘", "💪", "🥗", "😴", "✍️", "🎯", "🎸", "💻"];
const COLORS = [
  "#6366f1",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit; // verilibsə redaktə, verilməyibsə yeni vərdiş
}

export default function HabitFormDialog({ open, onOpenChange, habit }: Props) {
  const [title, setTitle] = useState(habit?.title ?? "");
  const [description, setDescription] = useState(habit?.description ?? "");
  const [icon, setIcon] = useState(habit?.icon ?? ICONS[0]);
  const [color, setColor] = useState(habit?.color ?? COLORS[0]);
  const [isPrivate, setIsPrivate] = useState(habit?.isPrivate ?? false);
  const [category, setCategory] = useState<string>(habit?.category ?? "Digər");

  const [createHabit, { isLoading: creating }] = useCreateHabitMutation();
  const [updateHabit, { isLoading: updating }] = useUpdateHabitMutation();
  const isLoading = creating || updating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      if (habit) {
        await updateHabit({
          id: habit.id,
          title,
          description,
          icon,
          color,
          isPrivate,
          category,
        }).unwrap();
        toast.success("Vərdiş yeniləndi");
      } else {
        await createHabit({
          title,
          description,
          icon,
          color,
          isPrivate,
          category,
        }).unwrap();
        toast.success("Vərdiş əlavə olundu");
        setTitle("");
        setDescription("");
        setIcon(ICONS[0]);
        setColor(COLORS[0]);
        setIsPrivate(false);
        setCategory("Digər");
      }
      onOpenChange(false);
    } catch {
      toast.error("Əməliyyat alınmadı. Yenidən cəhd edin.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{habit ? "Vərdişi redaktə et" : "Yeni vərdiş"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Ad</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Məsələn: Gündə 2 litr su iç"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Təsvir (istəyə bağlı)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>Kateqoriya</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`text-sm px-3 py-1.5 rounded-md border transition-colors ${
                    category === c
                      ? "border-primary bg-primary/10 font-medium"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {CATEGORY_ICONS[c]} {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>İkon</Label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className={`text-xl w-10 h-10 rounded-md border ${
                    icon === i ? "border-primary bg-primary/10" : "border-border"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Rəng</Label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    color === c ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer rounded-lg border p-3">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span className="text-sm">
              <span className="font-medium">🔒 Xüsusi vərdiş</span>
              <br />
              <span className="text-muted-foreground">
                Profilim açıq olsa belə bu vərdiş icmada görünməsin.
              </span>
            </span>
          </label>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Ləğv et
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Gözləyin..." : habit ? "Yadda saxla" : "Əlavə et"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}