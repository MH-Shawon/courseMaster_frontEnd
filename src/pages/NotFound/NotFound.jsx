import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
            <h1 className="text-4xl font-bold">404 — Page Not Found</h1>
            <p className="text-base-content/70">The page you are looking for does not exist.</p>
            <Link to="/" className="btn btn-primary">Go back home</Link>
        </div>
    );
}
