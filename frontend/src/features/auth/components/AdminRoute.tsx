
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth.context";

function AdminRoute() {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== "ADMIN") {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;
