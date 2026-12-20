import { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RootState } from "@/app/store";
import {
  useCreateTemplateMutation,
  useDeleteAdminUserMutation,
  useDeleteTemplateMutation,
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useGetTemplatesQuery,
  useUpdateAdminUserMutation,
  useUpdateTemplateMutation,
  type Template,
} from "@/services/api";
import { CATEGORIES } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const errMsg = (err: unknown) =>
  (err as { data?: { message?: string } })?.data?.message ||
  "Əməliyyat alınmadı";

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
};

/* ---------------- Ümumi baxış ---------------- */
function Overview() {
  const { data, isLoading } = useGetAdminStatsQuery();

  if (isLoading) return <p className="text-muted-foreground">Yüklənir...</p>;
  if (!data) return <p className="text-destructive">Yüklənmədi.</p>;

  const cards = [
    { label: "İstifadəçi", value: data.userCount, icon: "👥" },
    { label: "Bloklanmış", value: data.blockedCount, icon: "🚫" },
    { label: "Vərdiş", value: data.habitCount, icon: "🎯" },
    { label: "Ümumi işarə", value: data.logCount, icon: "✅" },
  ];
  const chart = data.last7Days.map((d) => ({
    date: d.date.slice(5),
    count: d.count,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="text-2xl">{c.icon}</div>
              <div className="text-2xl font-bold mt-1">{c.value}</div>
              <div className="text-sm text-muted-foreground">{c.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Son 7 gündə qeydiyyat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  strokeOpacity={0.15}
                />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v) => [v, "Yeni istifadəçi"]}
                />
                <Bar dataKey="count" fill="#729E58" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------- İstifadəçilər ---------------- */
function Users() {
  const me = useSelector((s: RootState) => s.auth.user);
  const { data: users, isLoading } = useGetAdminUsersQuery();
  const [updateUser] = useUpdateAdminUserMutation();
  const [deleteUser, { isLoading: deleting }] = useDeleteAdminUserMutation();
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(
    null
  );

  const handleUpdate = async (
    id: string,
    body: { role?: "user" | "admin"; isBlocked?: boolean },
    okMsg: string
  ) => {
    try {
      await updateUser({ id, ...body }).unwrap();
      toast.success(okMsg);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteUser(toDelete.id).unwrap();
      toast.success("İstifadəçi silindi");
      setToDelete(null);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (isLoading) return <p className="text-muted-foreground">Yüklənir...</p>;

  return (
    <>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ad</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Vərdiş</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Əməliyyat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((u) => {
                const isSelf = u.id === me?.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>{u.habitCount}</TableCell>
                    <TableCell>
                      {u.isBlocked ? (
                        <Badge variant="destructive">Bloklanıb</Badge>
                      ) : (
                        <Badge variant="outline">Aktiv</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1 whitespace-nowrap">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isSelf}
                        onClick={() =>
                          handleUpdate(
                            u.id,
                            { role: u.role === "admin" ? "user" : "admin" },
                            "Rol dəyişdi"
                          )
                        }
                      >
                        {u.role === "admin" ? "User et" : "Admin et"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isSelf}
                        onClick={() =>
                          handleUpdate(
                            u.id,
                            { isBlocked: !u.isBlocked },
                            u.isBlocked ? "Blokdan çıxarıldı" : "Bloklandı"
                          )
                        }
                      >
                        {u.isBlocked ? "Blokdan çıxar" : "Blokla"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={isSelf}
                        onClick={() => setToDelete({ id: u.id, name: u.name })}
                      >
                        Sil
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>İstifadəçini sil?</DialogTitle>
            <DialogDescription>
              "{toDelete?.name}" və onun bütün vərdişləri həmişəlik silinəcək.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>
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

/* ---------------- Şablonlar ---------------- */
function TemplateFormDialog({
  open,
  onOpenChange,
  template,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  template?: Template;
}) {
  const initialCategory =
    template && (CATEGORIES as readonly string[]).includes(template.category)
      ? template.category
      : "Digər";

  const [title, setTitle] = useState(template?.title ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [category, setCategory] = useState<string>(initialCategory);
  const [icon, setIcon] = useState(template?.icon ?? "⭐");

  const [create, { isLoading: creating }] = useCreateTemplateMutation();
  const [update, { isLoading: updating }] = useUpdateTemplateMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (template) {
        await update({
          id: template.id,
          title,
          description,
          category,
          icon,
        }).unwrap();
        toast.success("Şablon yeniləndi");
      } else {
        await create({ title, description, category, icon }).unwrap();
        toast.success("Şablon əlavə olundu");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{template ? "Şablonu redaktə et" : "Yeni şablon"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="t-title">Ad</Label>
            <Input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="t-desc">Təsvir</Label>
            <Textarea
              id="t-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="t-cat">Kateqoriya</Label>
              <select
                id="t-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-icon">İkon (emoji)</Label>
              <Input
                id="t-icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Ləğv et
            </Button>
            <Button type="submit" disabled={creating || updating}>
              Yadda saxla
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Templates() {
  const { data: templates, isLoading } = useGetTemplatesQuery();
  const [deleteTemplate] = useDeleteTemplateMutation();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await deleteTemplate(id).unwrap();
      toast.success("Şablon silindi");
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (isLoading) return <p className="text-muted-foreground">Yüklənir...</p>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreateOpen(true)}>+ Yeni şablon</Button>
      </div>

      {templates?.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          Hələ şablon yoxdur.
        </div>
      )}

      <div className="space-y-2">
        {templates?.map((t) => (
          <Card key={t.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="text-3xl">{t.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{t.title}</div>
                <div className="text-sm text-muted-foreground truncate">
                  {t.description}
                </div>
                <Badge variant="secondary" className="mt-1">
                  {t.category}
                </Badge>
              </div>
              <Button size="sm" variant="outline" onClick={() => setEditing(t)}>
                Redaktə
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(t.id)}
              >
                Sil
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <TemplateFormDialog
        key={createOpen ? "create-open" : "create-closed"}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      {editing && (
        <TemplateFormDialog
          key={editing.id}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          template={editing}
        />
      )}
    </div>
  );
}

/* ---------------- Səhifə ---------------- */
export default function AdminPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin panel</h1>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Ümumi baxış</TabsTrigger>
          <TabsTrigger value="users">İstifadəçilər</TabsTrigger>
          <TabsTrigger value="templates">Şablonlar</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <Overview />
        </TabsContent>
        <TabsContent value="users" className="mt-4">
          <Users />
        </TabsContent>
        <TabsContent value="templates" className="mt-4">
          <Templates />
        </TabsContent>
      </Tabs>
    </div>
  );
}