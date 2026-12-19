import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // yadda saxlama mümkün olmadı, vacib deyil
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      title={dark ? "Açıq rejim" : "Qaranlıq rejim"}
    >
      {dark ? "☀️" : "🌙"}
    </Button>
  );
}