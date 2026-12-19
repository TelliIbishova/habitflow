import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useRegisterMutation } from "@/services/api";
import { setCredentials } from "@/features/auth/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ThemeToggle from "@/components/ThemeToggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const result = await register({ name, email, password }).unwrap();
      dispatch(setCredentials(result));
      navigate("/dashboard");
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      setError(message || "Qeydiyyat alınmadı. Yenidən cəhd edin.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-gradient-to-b from-primary/20 via-primary/5 to-transparent" />

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-sm space-y-6">
        <Link to="/" className="block text-center text-2xl font-bold">
          🔥 Habit<span className="text-primary">Flow</span>
        </Link>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Qeydiyyat</CardTitle>
            <CardDescription>Yeni HabitFlow hesabı yaradın</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Ad</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Şifrə</Label>
                <Input
                  id="password"
                  type="password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Gözləyin..." : "Qeydiyyatdan keç"}
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                Artıq hesabınız var?{" "}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  Daxil olun
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            ← Ana səhifəyə qayıt
          </Link>
        </p>
      </div>
    </div>
  );
}