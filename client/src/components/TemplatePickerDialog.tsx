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

  const handleAdd = async (title: string, description: string, icon: string) => {
    try {
      await createHabit({ title, description, icon }).unwrap();
      toast.success(`"${title}" əlavə olundu`);
    } catch {
      toast.error("Əlavə olunmadı. Yenidən cəhd edin.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Hazır şablonlar</DialogTitle>
          <DialogDescription>
            Bir kliklə hazır vərdişi öz siyahına əlavə et.
          </DialogDescription>
        </DialogHeader>

        {isLoading && <p className="text-gray-500">Yüklənir...</p>}

        {templates?.length === 0 && (
          <p className="text-gray-500 text-center py-6">
            Hələ şablon yoxdur. Admin tezliklə əlavə edəcək.
          </p>
        )}

        <div className="space-y-2">
          {templates?.map((t) => {
            const already = existingTitles.has(t.title.toLowerCase());
            return (
              <div
                key={t.id}
                className="flex items-center gap-3 border rounded-lg p-3"
              >
                <div className="text-2xl">{t.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{t.title}</div>
                  {t.description && (
                    <div className="text-sm text-gray-500 truncate">
                      {t.description}
                    </div>
                  )}
                  <Badge variant="secondary" className="mt-1">
                    {t.category}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant={already ? "ghost" : "outline"}
                  disabled={already || adding}
                  onClick={() => handleAdd(t.title, t.description, t.icon)}
                >
                  {already ? "Əlavə olunub" : "Əlavə et"}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}