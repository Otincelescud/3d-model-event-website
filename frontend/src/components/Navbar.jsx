import { NavLink, Link } from "react-router-dom"
import ThemeToggle from "./ThemeToggle"

const links = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/join", label: "Join" },
]

export default function Navbar() {
    return (
        <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
                <Link to="/" className="flex items-center gap-2 text-base font-semibold tracking-tight">
                    <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
                    3D Model <span className="text-muted-foreground">Expo</span>
                </Link>

                <div className="flex items-center gap-1 text-sm">
                    {links.map(({ to, label, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `rounded-md px-3 py-1.5 transition-colors ${
                                    isActive
                                        ? "bg-accent font-medium text-accent-foreground"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                    <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
                    <ThemeToggle />
                </div>
            </div>
        </nav>
    )
}
