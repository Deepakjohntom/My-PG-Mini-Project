import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

export default function UserDashboard() {
    const { user } = useApp();
    const navigate = useNavigate();

    return (
        <div className="p-8 animate-pop-in">
            <h1 className="text-2xl font-bold mb-4">Welcome, {user?.name || "User"}!</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div
                    onClick={() => navigate("/search")}
                    className="bg-card p-6 rounded-xl border hover:border-primary/50 cursor-pointer transition-colors"
                >
                    <h2 className="text-xl font-semibold mb-2">Find Parking</h2>
                    <p className="text-muted-foreground">Search and book parking spots nearby.</p>
                </div>

                <div
                    onClick={() => navigate("/parking-list")}
                    className="bg-card p-6 rounded-xl border hover:border-primary/50 cursor-pointer transition-colors"
                >
                    <h2 className="text-xl font-semibold mb-2">My Bookings</h2>
                    <p className="text-muted-foreground">View your active and past parking reservations.</p>
                </div>

                <div className="bg-card p-6 rounded-xl border">
                    <h2 className="text-xl font-semibold mb-2">Profile</h2>
                    <p className="text-muted-foreground">Manage your account settings.</p>
                </div>
            </div>
        </div>
    );
}
