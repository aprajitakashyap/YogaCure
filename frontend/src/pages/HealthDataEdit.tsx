import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Activity, Target, Heart, ChevronLeft, Plus, X } from "lucide-react";
import { profileAPI } from "@/services/api";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";

interface HealthData {
    lifestyle?: {
        activityLevel?: string;
        exerciseFrequency?: string;
        sleepHours?: number;
        stressLevel?: string;
    };
    pain?: {
        areas?: string[];
        intensity?: string;
        frequency?: string;
    };
    goals?: {
        primary?: string[];
        secondary?: string[];
    };
}

const HealthDataEdit = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [activityLevel, setActivityLevel] = useState("");
    const [exerciseFrequency, setExerciseFrequency] = useState("");
    const [sleepHours, setSleepHours] = useState("");
    const [stressLevel, setStressLevel] = useState("");

    const [painAreas, setPainAreas] = useState<string[]>([]);
    const [newPainArea, setNewPainArea] = useState("");
    const [painIntensity, setPainIntensity] = useState("");
    const [painFrequency, setPainFrequency] = useState("");

    const [primaryGoals, setPrimaryGoals] = useState<string[]>([]);
    const [newPrimaryGoal, setNewPrimaryGoal] = useState("");
    const [secondaryGoals, setSecondaryGoals] = useState<string[]>([]);
    const [newSecondaryGoal, setNewSecondaryGoal] = useState("");

    useEffect(() => {
        loadHealthData();
    }, []);

    const loadHealthData = async () => {
        try {
            setLoading(true);
            const data: HealthData = await profileAPI.getHealthData();

            if (data.lifestyle) {
                setActivityLevel(data.lifestyle.activityLevel || "");
                setExerciseFrequency(data.lifestyle.exerciseFrequency || "");
                setSleepHours(data.lifestyle.sleepHours?.toString() || "");
                setStressLevel(data.lifestyle.stressLevel || "");
            }

            if (data.pain) {
                setPainAreas(data.pain.areas || []);
                setPainIntensity(data.pain.intensity || "");
                setPainFrequency(data.pain.frequency || "");
            }

            if (data.goals) {
                setPrimaryGoals(data.goals.primary || []);
                setSecondaryGoals(data.goals.secondary || []);
            }
        } catch (error) {
            console.error("Failed to load health data:", error);
            toast.error("Failed to load health data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);

            const healthData: HealthData = {
                lifestyle: {
                    activityLevel: activityLevel || undefined,
                    exerciseFrequency: exerciseFrequency || undefined,
                    sleepHours: sleepHours ? Number(sleepHours) : undefined,
                    stressLevel: stressLevel || undefined,
                },
                pain: {
                    areas: painAreas,
                    intensity: painIntensity || undefined,
                    frequency: painFrequency || undefined,
                },
                goals: {
                    primary: primaryGoals,
                    secondary: secondaryGoals,
                },
            };

            await profileAPI.updateHealthData(healthData);
            toast.success("Health data updated successfully!");
            navigate("/dashboard");
        } catch (error: any) {
            toast.error(error.message || "Failed to update health data");
        } finally {
            setSaving(false);
        }
    };

    const addPainArea = () => {
        if (newPainArea.trim() && !painAreas.includes(newPainArea.trim())) {
            setPainAreas([...painAreas, newPainArea.trim()]);
            setNewPainArea("");
        }
    };

    const removePainArea = (area: string) => {
        setPainAreas(painAreas.filter((a) => a !== area));
    };

    const addPrimaryGoal = () => {
        if (newPrimaryGoal.trim() && !primaryGoals.includes(newPrimaryGoal.trim()) && primaryGoals.length < 3) {
            setPrimaryGoals([...primaryGoals, newPrimaryGoal.trim()]);
            setNewPrimaryGoal("");
        }
    };

    const removePrimaryGoal = (goal: string) => {
        setPrimaryGoals(primaryGoals.filter((g) => g !== goal));
    };

    const addSecondaryGoal = () => {
        if (newSecondaryGoal.trim() && !secondaryGoals.includes(newSecondaryGoal.trim())) {
            setSecondaryGoals([...secondaryGoals, newSecondaryGoal.trim()]);
            setNewSecondaryGoal("");
        }
    };

    const removeSecondaryGoal = (goal: string) => {
        setSecondaryGoals(secondaryGoals.filter((g) => g !== goal));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen wellness-pattern">
            <Navbar showDashboard={true} />

            <div className="container mx-auto px-4 py-12 max-w-4xl">
                <Button
                    variant="ghost"
                    onClick={() => navigate("/dashboard")}
                    className="mb-6"
                >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back to Dashboard
                </Button>

                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-3 text-white">
                        Health Status & Goals
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Update your health information to get personalized recommendations
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Lifestyle Section */}
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                                <Activity className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Lifestyle</h2>
                                <p className="text-sm text-muted-foreground">Your daily activity and habits</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Activity Level</Label>
                                <Select value={activityLevel} onValueChange={setActivityLevel}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select activity level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sedentary">Sedentary</SelectItem>
                                        <SelectItem value="light">Light</SelectItem>
                                        <SelectItem value="moderate">Moderate</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="very-active">Very Active</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Exercise Frequency</Label>
                                <Select value={exerciseFrequency} onValueChange={setExerciseFrequency}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select frequency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="never">Never</SelectItem>
                                        <SelectItem value="rarely">Rarely</SelectItem>
                                        <SelectItem value="1-2/week">1-2 times/week</SelectItem>
                                        <SelectItem value="3-4/week">3-4 times/week</SelectItem>
                                        <SelectItem value="5+/week">5+ times/week</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Sleep Hours (per night)</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="24"
                                    value={sleepHours}
                                    onChange={(e) => setSleepHours(e.target.value)}
                                    placeholder="e.g., 7"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Stress Level</Label>
                                <Select value={stressLevel} onValueChange={setStressLevel}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select stress level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="moderate">Moderate</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="very-high">Very High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </Card>

                    {/* Pain Section */}
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center">
                                <Heart className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Pain Information</h2>
                                <p className="text-sm text-muted-foreground">Areas of discomfort or pain</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Pain Areas</Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={newPainArea}
                                        onChange={(e) => setNewPainArea(e.target.value)}
                                        placeholder="e.g., lower back, neck"
                                        onKeyPress={(e) => e.key === "Enter" && addPainArea()}
                                    />
                                    <Button type="button" onClick={addPainArea}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {painAreas.map((area) => (
                                        <Badge key={area} variant="secondary" className="gap-1">
                                            {area}
                                            <X
                                                className="h-3 w-3 cursor-pointer"
                                                onClick={() => removePainArea(area)}
                                            />
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Pain Intensity</Label>
                                    <Select value={painIntensity} onValueChange={setPainIntensity}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select intensity" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            <SelectItem value="mild">Mild</SelectItem>
                                            <SelectItem value="moderate">Moderate</SelectItem>
                                            <SelectItem value="severe">Severe</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Pain Frequency</Label>
                                    <Select value={painFrequency} onValueChange={setPainFrequency}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select frequency" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="never">Never</SelectItem>
                                            <SelectItem value="occasional">Occasional</SelectItem>
                                            <SelectItem value="frequent">Frequent</SelectItem>
                                            <SelectItem value="constant">Constant</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Goals Section */}
                    <Card className="p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                <Target className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Goals</h2>
                                <p className="text-sm text-muted-foreground">What do you want to achieve?</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Primary Goals (max 3)</Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={newPrimaryGoal}
                                        onChange={(e) => setNewPrimaryGoal(e.target.value)}
                                        placeholder="e.g., flexibility, pain relief"
                                        onKeyPress={(e) => e.key === "Enter" && addPrimaryGoal()}
                                        disabled={primaryGoals.length >= 3}
                                    />
                                    <Button
                                        type="button"
                                        onClick={addPrimaryGoal}
                                        disabled={primaryGoals.length >= 3}
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {primaryGoals.map((goal) => (
                                        <Badge key={goal} className="bg-purple-100 text-purple-700 border-purple-200 gap-1">
                                            {goal}
                                            <X
                                                className="h-3 w-3 cursor-pointer"
                                                onClick={() => removePrimaryGoal(goal)}
                                            />
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Secondary Goals (optional)</Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={newSecondaryGoal}
                                        onChange={(e) => setNewSecondaryGoal(e.target.value)}
                                        placeholder="e.g., better sleep, stress reduction"
                                        onKeyPress={(e) => e.key === "Enter" && addSecondaryGoal()}
                                    />
                                    <Button type="button" onClick={addSecondaryGoal}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {secondaryGoals.map((goal) => (
                                        <Badge key={goal} variant="outline" className="gap-1">
                                            {goal}
                                            <X
                                                className="h-3 w-3 cursor-pointer"
                                                onClick={() => removeSecondaryGoal(goal)}
                                            />
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex gap-3 justify-end">
                        <Button
                            variant="outline"
                            onClick={() => navigate("/dashboard")}
                            disabled={saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="btn-wellness"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HealthDataEdit;
