import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { painSchema, type PainFormData } from "@/lib/validations/onboarding";
import { useOnboarding } from "@/hooks/useOnboarding";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface OnboardingPainProps {
  onNext: () => void;
}

const OnboardingPain = ({ onNext }: OnboardingPainProps) => {
  const { savePain } = useOnboarding();
  
  const form = useForm<PainFormData>({
    resolver: zodResolver(painSchema),
    defaultValues: {
      pain_areas: [],
      pain_severity: 0,
      pain_types: [],
      pain_triggers: [],
      pain_duration: undefined,
      affected_side: undefined,
    },
  });

  const onSubmit = async (data: PainFormData) => {
    await savePain(data);
    onNext();
  };

  const painAreasOptions = [
    "Neck",
    "Shoulders",
    "Upper Back",
    "Lower Back",
    "Hips",
    "Knees",
    "Ankles",
    "Wrists",
    "Elbows",
  ];

  const painTypesOptions = [
    { value: "sharp", label: "Sharp" },
    { value: "dull", label: "Dull" },
    { value: "burning", label: "Burning" },
    { value: "tingling", label: "Tingling" },
    { value: "throbbing", label: "Throbbing" },
    { value: "shooting", label: "Shooting" },
    { value: "stabbing", label: "Stabbing" },
  ];

  const painTriggersOptions = [
    "Sitting",
    "Standing",
    "Walking",
    "Bending",
    "Lifting",
    "Twisting",
    "Exercise",
    "Cold Weather",
    "Stress",
  ];

  return (
    <Form {...form}>
      <form id="step-4-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="pain_areas"
          render={() => (
            <FormItem>
              <FormLabel>Pain Areas (optional)</FormLabel>
              <div className="grid md:grid-cols-3 gap-3">
                {painAreasOptions.map((area) => (
                  <FormField
                    key={area}
                    control={form.control}
                    name="pain_areas"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(area)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, area]
                                : current.filter((val) => val !== area);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{area}</Label>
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
          name="pain_severity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pain Severity (0 = No Pain, 10 = Worst Pain)</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  <Slider
                    min={0}
                    max={10}
                    step={1}
                    value={[field.value || 0]}
                    onValueChange={(vals) => field.onChange(vals[0])}
                  />
                  <div className="text-center text-sm text-muted-foreground">{field.value || 0}</div>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="pain_types"
          render={() => (
            <FormItem>
              <FormLabel>Pain Types (optional)</FormLabel>
              <div className="grid md:grid-cols-2 gap-3">
                {painTypesOptions.map((type) => (
                  <FormField
                    key={type.value}
                    control={form.control}
                    name="pain_types"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(type.value as any)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, type.value as any]
                                : current.filter((val) => val !== type.value);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{type.label}</Label>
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
          name="pain_triggers"
          render={() => (
            <FormItem>
              <FormLabel>Pain Triggers (optional)</FormLabel>
              <div className="grid md:grid-cols-3 gap-3">
                {painTriggersOptions.map((trigger) => (
                  <FormField
                    key={trigger}
                    control={form.control}
                    name="pain_triggers"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(trigger)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, trigger]
                                : current.filter((val) => val !== trigger);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{trigger}</Label>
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
            name="pain_duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pain Duration</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="acute">Acute (less than 6 weeks)</SelectItem>
                    <SelectItem value="subacute">Subacute (6-12 weeks)</SelectItem>
                    <SelectItem value="chronic">Chronic (more than 12 weeks)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="affected_side"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Affected Side</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select side" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                    <SelectItem value="central">Central</SelectItem>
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

export default OnboardingPain;
