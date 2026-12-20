import { toast } from "sonner";
import {
  useCreateHabitMutation,
  useGetHabitsQuery,
  useGetTemplatesQuery,
} from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TemplatePickerDialog({ open, onOpenChange }: Props) {
  const { data: templates, isLoading } = useGetTemplatesQuery();
  const { data: habits } = useGetHabitsQuery();
  const [createHabit, { isLoading: adding }] = useCreateHabitMutation();

  // Eyni adlı vərdişi artıq əlavə edibsə, düyməni söndür
  const existingTitles = new Set(habits?.map((h) => h.title.toLowerCase()));

  const handleAdd = async (
    title: string,
    description: string,
    icon: string,
    category: string
  ) => {
    try {
      await createHabit({ title, description, icon, category }).unwrap();
      toast.success(`"${title}" əlavə olundu`);
    } catch {
      toast.error("Əlavə olunmadı. Yenidən cəhd edin.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-lg max-h-[85vh] overflow-hidden flex flex-col gap-4 p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle>Hazır şablonlar</DialogTitle>
          <DialogDescription>
            Bir kliklə hazır vərdişi öz siyahına əlavə et.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-2 pr-1">
          {isLoading && <p className="text-muted-foreground">Yüklənir...</p>}

          {templates?.length === 0 && (
            <p className="text-muted-foreground text-center py-6">
              Hələ şablon yoxdur. Admin tezliklə əlavə edəcək.
            </p>
          )}

          {templates?.map((t) => {
            const already = existingTitles.has(t.title.toLowerCase());
            return (
              <div
                key={t.id}
                className="flex items-start gap-3 border rounded-lg p-3 bg-card"
              >
                <div className="text-2xl w-10 h-10 shrink-0 flex items-center justify-center rounded-lg bg-primary/10">
                  {t.icon}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="font-medium leading-tight break-words">
                    {t.title}
                  </div>
                  {t.description && (
                    <p className="text-sm text-muted-foreground leading-snug break-words line-clamp-2">
                      {t.description}
                    </p>
                  )}
                  <Badge variant="secondary">{t.category}</Badge>
                </div>

                <Button
                  size="sm"
                  className="shrink-0"
                  variant={already ? "ghost" : "outline"}
                  disabled={already || adding}
                  onClick={() =>
                    handleAdd(t.title, t.description, t.icon, t.category)
                  }
                >
                  {already ? "✓ Əlavə olunub" : "Əlavə et"}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}