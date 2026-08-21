import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

function readTheme() {
    try {
        const stored = localStorage.getItem("theme")
        if (stored === "dark" || stored === "light") return stored
    } catch {
        /* storage unavailable — fall back to the OS preference */
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export default function ThemeToggle() {
    // The inline script in index.html already applied the class; this just
    // mirrors it into React state so the icon matches on first render.
    const [theme, setTheme] = useState(readTheme)

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        try {
            localStorage.setItem("theme", theme)
        } catch {
            /* nothing to persist to — the class above still applies */
        }
    }, [theme])

    const isDark = theme === "dark"

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="rounded-full"
        >
            {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </Button>
    )
}
