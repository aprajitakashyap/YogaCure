import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { routineAPI } from "@/services/api";
import { toast } from "sonner";

const RecommendedRoutineDetail = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const routine = state?.routine;

    if (!routine) {
        return <div className="p-6">No routine data. Go back.</div>;
    }

    const handleAdd = async () => {
        try {
            const created = await routineAPI.createRoutine({
                title: routine.title,
                description: routine.description || routine.purpose || "",
                exercises: routine.exercises || [],
                difficulty: routine.difficulty || "beginner",
                duration: routine.duration,
                targetAreas: routine.recommendedFor || []
            });

            toast.success("Added to My Routines");
            navigate(`/routines/${created._id}`);
        } catch (err: any) {
            toast.error(err.message || "Failed to add routine");
        }
    };

    return (
        <div className="container mx-auto max-w-3xl p-6">
            <BackButton />
            <h1 className="text-3xl font-bold mb-3">{routine.title}</h1>
            <p className="text-muted-foreground mb-5">{routine.description}</p>

            <div className="space-y-2 mb-8">
                {routine.exercises?.map((ex: any, i: number) => (
                    <div key={i} className="border p-3 rounded">
                        {ex.name || ex.title}
                    </div>
                ))}
            </div>

            <Button onClick={handleAdd}>Add to My Routines</Button>
            <Button variant="outline" className="ml-3" onClick={() => window.print()}>
                Download PDF
            </Button>
        </div>
    );
};

export default RecommendedRoutineDetail;
