import { NavLink, Link } from "react-router-dom"

const links = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/join", label: "Join" },
]

export default function Navbar() {
    return (
        <nav className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
                <Link to="/" className="text-base font-semibold tracking-tight">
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
                                        ? "bg-muted font-medium text-foreground"
                                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                }`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </div>
            </div>
        </nav>
    )
}
