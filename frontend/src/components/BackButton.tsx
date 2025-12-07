import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const BackButton = () => {
    const navigate = useNavigate();

    return (
        <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 mb-4 hover:bg-transparent p-0 h-auto"
        >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
        </Button>
    );
};
