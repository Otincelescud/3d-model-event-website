import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <footer className="mt-auto border-t">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
                <p>© {new Date().getFullYear()} 3D Model Expo</p>
                <div className="flex items-center gap-5">
                    <Link to="/about" className="transition-colors hover:text-foreground">
                        About
                    </Link>
                    <Link to="/join" className="transition-colors hover:text-foreground">
                        Join
                    </Link>
                </div>
            </div>
        </footer>
    )
}
