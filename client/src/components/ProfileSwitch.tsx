import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import type { RootState } from "@/app/store";
import { updateUser } from "@/features/auth/authSlice";
import { useUpdateProfileMutation } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";

export default function ProfileSwitch() {
  const user = useSelector((s: RootState) => s.auth.user);
  const dispatch = useDispatch();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const isPublic = user?.isPublic === true;

  const toggle = async () => {
    try {
      const res = await updateProfile({ isPublic: !isPublic }).unwrap();
      dispatch(updateUser(res.user));
      toast.success(
        res.user.isPublic ? "Profil icmaya açıldı" : "Profil gizli edildi"
      );
    } catch {
      toast.error("Dəyişdirilmədi. Yenidən cəhd edin.");
    }
  };

  return (
    <Card>
      <CardContent className="p-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="font-medium">Profilim icmaya görünsün</div>
          <p className="text-sm text-muted-foreground">
            {isPublic
              ? "Digər istifadəçilər vərdişlərini və streak-ini görür. Xüsusi vərdişlər gizli qalır."
              : "Profilin gizlidir. Heç kim səni görmür."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isPublic}
          disabled={isLoading}
          onClick={toggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            isPublic ? "bg-primary" : "bg-muted-foreground/40"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
              isPublic ? "translate-x-5" : ""
            }`}
          />
        </button>
      </CardContent>
    </Card>
  );
}