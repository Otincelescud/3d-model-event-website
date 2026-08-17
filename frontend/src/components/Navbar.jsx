import { Link } from "react-router-dom"

export default function Navbar() {
    return (
        <nav className="flex items-center justify-between px-6 py-4 border-b">
            <Link to="/" className="font-semibold text-lg">
                3D Model Expo
            </Link>
            <div className="flex items-center gap-6">
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
                <Link to="/join">Join</Link>
            </div>
        </nav>
    )
}