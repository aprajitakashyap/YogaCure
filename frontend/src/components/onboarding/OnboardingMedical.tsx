import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { medicalSchema, type MedicalFormData } from "@/lib/validations/onboarding";
import { useOnboarding } from "@/hooks/useOnboarding";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";

interface OnboardingMedicalProps {
  onNext: () => void;
}

const OnboardingMedical = ({ onNext }: OnboardingMedicalProps) => {
  const { saveMedical } = useOnboarding();
  
  const form = useForm<MedicalFormData>({
    resolver: zodResolver(medicalSchema),
    defaultValues: {
      blood_group: undefined,
      chronic_illnesses: [],
      other_conditions: "",
      past_surgeries: "",
      current_medications: "",
    },
  });

  const onSubmit = async (data: MedicalFormData) => {
    await saveMedical(data);
    onNext();
  };

  const chronicIllnessesOptions = [
    "Diabetes",
    "Hypertension",
    "Heart Disease",
    "Asthma",
    "Arthritis",
    "Osteoporosis",
    "Thyroid Issues",
    "None",
  ];

  return (
    <Form {...form}>
      <form id="step-3-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="blood_group"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Blood Group</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="chronic_illnesses"
          render={() => (
            <FormItem>
              <FormLabel>Chronic Illnesses (optional)</FormLabel>
              <div className="grid md:grid-cols-2 gap-3">
                {chronicIllnessesOptions.map((illness) => (
                  <FormField
                    key={illness}
                    control={form.control}
                    name="chronic_illnesses"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(illness)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              const updated = checked
                                ? [...current, illness]
                                : current.filter((val) => val !== illness);
                              field.onChange(updated);
                            }}
                          />
                        </FormControl>
                        <Label className="font-normal cursor-pointer">{illness}</Label>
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
          name="other_conditions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Other Medical Conditions</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="List any other medical conditions or concerns..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Include allergies, recent diagnoses, or conditions not listed above
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="past_surgeries"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Past Surgeries or Major Injuries</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe any past surgeries or major injuries..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="current_medications"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Current Medications</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="List all current medications and supplements..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Include dosage if known
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="bg-muted/50 p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">
            🔒 Your medical information is confidential and will only be used to create personalized yoga recommendations.
          </p>
        </div>
      </form>
    </Form>
  );
};

export default OnboardingMedical;
