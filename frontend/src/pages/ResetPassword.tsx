import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";

const ResetPassword = () => {
    const [params] = useSearchParams();
    const token = params.get("token");

    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReset = async () => {
        if (!token) {
            toast({
                title: "Invalid link",
                description: "Reset token is missing.",
                variant: "destructive",
            });
            return;
        }

        if (password !== confirm) {
            toast({
                title: "Passwords do not match",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/auth/reset-password`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token, password }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                toast({
                    title: "Error",
                    description: data.message || "Something went wrong",
                    variant: "destructive",
                });
                setLoading(false);
                return;
            }

            toast({
                title: "Success",
                description: "Your password has been reset.",
            });

            navigate("/auth");
        } catch (err) {
            toast({
                title: "Error",
                description: "Network error occurred",
                variant: "destructive",
            });
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
            <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-6">
                <h1 className="text-2xl font-bold text-center mb-4">Reset Password</h1>

                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">New Password</label>
                        <Input
                            type="password"
                            placeholder="Enter new password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">Confirm Password</label>
                        <Input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                        />
                    </div>

                    <Button className="w-full" onClick={handleReset} disabled={loading}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
