import { Navigate } from "react-router-dom";

type Props = {
    children: JSX.Element;
    role: "admin" | "user";
};

export default function ProtectedRoute({ children, role }: Props) {
    const savedRole = localStorage.getItem("role");

    if (!savedRole) {
        return <Navigate to="/auth" replace />;
    }

    if (savedRole !== role) {
        // Redirect to the appropriate dashboard based on their ACTUAL role
        if (savedRole === 'admin') {
            return <Navigate to="/admin" replace />;
        } else {
            return <Navigate to="/search" replace />;
        }
    }

    return children;
}