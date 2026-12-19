import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
      <div className="text-6xl">🔥</div>
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-gray-600">Axtardığın səhifə tapılmadı.</p>
      <Button asChild>
        <Link to="/">Ana səhifəyə qayıt</Link>
      </Button>
    </div>
  );
}