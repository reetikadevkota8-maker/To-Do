import { Link } from "react-router-dom";

function Brand() {
    return (
        <Link className="brand" to="/login" aria-label="Taskora home">
            <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
            </span>
            <span className="brand-name">taskora</span>
        </Link>
    );
}

export default function AuthLayout({ children }) {
    return (
        <div className="signup-page">
            <main className="signup-panel">
                <div className="mobile-brand"><Brand /></div>
                {children}
                <p className="panel-caption">Simple plans. Meaningful progress.</p>
            </main>
        </div>
    );
}
