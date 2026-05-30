import { Moon, Sun } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ThemeToggle() {
    const { theme, toggleTheme } = useApp();

    return (
        <button
            onClick={toggleTheme}
            className="p-2 hover:bg-secondary rounded-lg transition-colors flex items-center justify-center"
            aria-label="Toggle theme"
        >
            {theme === "light" ? (
                <Moon className="w-5 h-5 text-foreground transition-all animate-fade-in" />
            ) : (
                <Sun className="w-5 h-5 text-primary transition-all animate-fade-in" />
            )}
        </button>
    );
}
