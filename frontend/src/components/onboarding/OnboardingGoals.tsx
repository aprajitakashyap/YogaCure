import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { goalsSchema, type GoalsFormData } from "@/lib/validations/onboarding";
import { useOnboarding } from "@/hooks/useOnboarding";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface OnboardingGoalsProps {
  onNext: () => void;
}

const OnboardingGoals = ({ onNext }: OnboardingGoalsProps) => {
  const { saveGoals } = useOnboarding();
  
  const form = useForm<GoalsFormData>({
    resolver: zodResolver(goalsSchema),
    defaultValues: {
      wellness_goals: [],
      skill_level: undefined,
      practice_days: [],
      preferred_time_slot: "morning",
      session_length: 30,
      available_equipment: [],
      language_preference: "english",
    },
  });

  const onSubmit = async (data: GoalsFormData) => {
    await saveGoals(data);
    onNext();
  };

  const wellnessGoalsOptions = [
    "Reduce Pain",
    "Improve Flexibility",
    "Build Strength",
    "Better Posture",
    "Stress Relief",
    "Better Sleep",
    "Weight Management",
    "Injury Recovery",
  ];

  const daysOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const equipmentOptions = [
    "Yoga Mat",
    "Yoga Blocks",
    "Resistance Bands",
    "Bolster",
    "Strap",
    "No Equipment",
  ];

  return (
    <Form {...form}>
      <form id="step-5-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="wellness_goals"
          render={() => (
            <FormItem>
              <FormLabel>Wellness Goals * (select at least one)</FormLabel>
              <div className="grid md:grid-cols-2 gap-3">
                {wellnessGoalsOptions.map((goal) => (
                  <FormField
                    key={goal}
                    control={form.control}
                    name="wellness_goals"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(goal)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, goal]
                                : current.filter((val) => val !== goal);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{goal}</Label>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="skill_level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Skill Level *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your skill level" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="practice_days"
          render={() => (
            <FormItem>
              <FormLabel>Practice Days * (select at least one)</FormLabel>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {daysOptions.map((day) => (
                  <FormField
                    key={day}
                    control={form.control}
                    name="practice_days"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(day)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, day]
                                : current.filter((val) => val !== day);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{day}</Label>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="preferred_time_slot"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preferred Time</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="session_length"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Session Length (minutes)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="5" 
                    max="120" 
                    {...field}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="available_equipment"
          render={() => (
            <FormItem>
              <FormLabel>Available Equipment</FormLabel>
              <div className="grid md:grid-cols-2 gap-3">
                {equipmentOptions.map((equipment) => (
                  <FormField
                    key={equipment}
                    control={form.control}
                    name="available_equipment"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(equipment)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, equipment]
                                : current.filter((val) => val !== equipment);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{equipment}</Label>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
};

export default OnboardingGoals;
