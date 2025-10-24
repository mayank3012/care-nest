import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../components/ui/form";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";
import { type ControllerRenderProps } from "react-hook-form";
import { MultiSelect } from "../../components/ui/multi-select";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../context/providers/user.provider";
import { callApi } from "../../services/genericApi";
import { useToast } from "../../components/ui/use-toast";
import { Toaster } from "../../components/ui/toaster";
import { API_ENDPOINTS } from "../../config/config";

const COMMON_ALLERGIES = [
  { value: "peanuts", label: "Peanuts" },
  { value: "tree_nuts", label: "Tree Nuts" },
  { value: "milk", label: "Milk" },
  { value: "egg", label: "Egg" },
  { value: "soy", label: "Soy" },
  { value: "wheat", label: "Wheat" },
  { value: "fish", label: "Fish" },
  { value: "shellfish", label: "Shellfish" },
  { value: "penicillin", label: "Penicillin" },
  { value: "latex", label: "Latex" },
  { value: "bee_stings", label: "Bee Stings" },
  { value: "dust_mites", label: "Dust Mites" },
  { value: "mold", label: "Mold" },
  { value: "pet_dander", label: "Pet Dander" }
];

// Zod validation schema
const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  mobile: z.string().regex(/^[0-9]{10}$/, "Enter a valid 10-digit mobile number"),
  dateOfBirth: z.string().nonempty("Date of birth is required"),
  gender: z.enum(["male", "female", "other"]).describe("Gender is required"),
  role: z.enum(["senior", "caregiver"]).describe("Role is required"),
  medicalHistory: z.string().optional(),
  currentMedications: z.string().optional(),
  allergies: z.array(z.string()).optional(),
  address: z.string().optional(),
  emergencyContact: z.string().regex(/^[0-9]{10}$/, "Enter a valid 10-digit emergency number"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const CompleteProfile: React.FC = () => {

  const user = useUser();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      mobile: "",
      dateOfBirth: "",
      emergencyContact: "",
      gender:"male",
      role:"senior",
      allergies: [],
    }
  });

  const navigate = useNavigate();
  const { toast } = useToast();

  const onSubmit = async (data: ProfileFormData) => {
    try {
      data.mobile = "+91"+data.mobile.trim();
      data.emergencyContact = "+91"+data.emergencyContact.trim();
      console.log(data);
      await callApi(API_ENDPOINTS.user.update, 'POST', data);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      navigate('/home');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Toaster />
      <div className="flex flex-col gap-6 p-6">
        <div className="font-bold text-2xl">Complete Your Profile</div>
        <div>
          <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4 space-y-4">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "name"> }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Full Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "email"> }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" readOnly placeholder="Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mobile */}
            <FormField
              control={form.control}
              name="mobile"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "mobile"> }) => (
                <FormItem>
                  <FormLabel>Mobile</FormLabel>
                  <FormControl>
                    <Input placeholder="10-digit number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date of Birth */}
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "dateOfBirth"> }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Gender */}
            <FormField
              control={form.control}
              name="gender"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "gender"> }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Role */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "role"> }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="senior">Senior</SelectItem>
                      <SelectItem value="caregiver">Caregiver</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Conditions */}
            <FormField
              control={form.control}
              name="medicalHistory"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "medicalHistory"> }) => (
                <FormItem>
                  <FormLabel>Medical History</FormLabel>
                  <FormControl>
                    <Textarea placeholder="E.g., Diabetes, Hypertension" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Medications */}
            <FormField
              control={form.control}
              name="currentMedications"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "currentMedications"> }) => (
                <FormItem>
                  <FormLabel>Current Medications</FormLabel>
                  <FormControl>
                    <Textarea placeholder="E.g., Metformin 500mg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* alergies */}
            <FormField
              control={form.control}
              name="allergies"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "allergies"> }) => (
                <FormItem>
                  <FormLabel>Allergies</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={COMMON_ALLERGIES}
                      selected={field.value || []}
                      onChange={field.onChange}
                      placeholder="Select allergies..."
                      emptyMessage="No matching allergies found."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "address"> }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Street, City, State" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Emergency Contact */}
            <FormField
              control={form.control}
              name="emergencyContact"
              render={({ field }: { field: ControllerRenderProps<ProfileFormData, "emergencyContact"> }) => (
                <FormItem>
                  <FormLabel>Emergency Contact</FormLabel>
                  <FormControl>
                    <Input placeholder="Emergency Phone Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button type="submit" className="w-full md:mt-7 cursor-pointer">
              Save Profile
            </Button>
          </form>
        </Form>
      </div>
    </div>
    </>
  );
};

export default CompleteProfile;
