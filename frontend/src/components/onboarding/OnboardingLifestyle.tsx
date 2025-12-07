import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { lifestyleSchema, type LifestyleFormData } from "@/lib/validations/onboarding";
import { useOnboarding } from "@/hooks/useOnboarding";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface OnboardingLifestyleProps {
  onNext: () => void;
}

const OnboardingLifestyle = ({ onNext }: OnboardingLifestyleProps) => {
  const { saveLifestyle } = useOnboarding();
  
  const form = useForm<LifestyleFormData>({
    resolver: zodResolver(lifestyleSchema),
    defaultValues: {
      activity_level: "" as any,
      daily_sitting_hours: 8,
      daily_standing_hours: 4,
      average_sleep_hours: 7,
      sleep_quality: 5,
      stress_level: 5,
      smoking_habit: "never",
      alcohol_consumption: "never",
    },
  });

  const onSubmit = async (data: LifestyleFormData) => {
    await saveLifestyle(data);
    onNext();
  };

  return (
    <Form {...form}>
      <form id="step-2-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="activity_level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Activity Level *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your activity level" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                  <SelectItem value="lightly_active">Lightly Active (1-3 days/week)</SelectItem>
                  <SelectItem value="moderately_active">Moderately Active (3-5 days/week)</SelectItem>
                  <SelectItem value="very_active">Very Active (6-7 days/week)</SelectItem>
                  <SelectItem value="extremely_active">Extremely Active (intense daily)</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="daily_sitting_hours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Daily Sitting Hours</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="0" 
                    max="24" 
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : "")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="daily_standing_hours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Daily Standing Hours</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="0" 
                    max="24" 
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : "")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="average_sleep_hours"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Average Sleep Hours</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  step="0.5"
                  min="0" 
                  max="24" 
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : "")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="sleep_quality"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sleep Quality (1-10)</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <Slider
                    min={1}
                    max={10}
                    step={1}
                    value={[field.value || 5]}
                    onValueChange={(vals) => field.onChange(vals[0])}
                  />
                  <div className="text-center text-sm text-muted-foreground">{field.value || 5}</div>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="stress_level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stress Level (1-10)</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <Slider
                    min={1}
                    max={10}
                    step={1}
                    value={[field.value || 5]}
                    onValueChange={(vals) => field.onChange(vals[0])}
                  />
                  <div className="text-center text-sm text-muted-foreground">{field.value || 5}</div>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="smoking_habit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Smoking Habit</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="former">Former Smoker</SelectItem>
                    <SelectItem value="occasionally">Occasionally</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="alcohol_consumption"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Alcohol Consumption</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="occasionally">Occasionally</SelectItem>
                    <SelectItem value="moderately">Moderately</SelectItem>
                    <SelectItem value="frequently">Frequently</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
};

export default OnboardingLifestyle;
