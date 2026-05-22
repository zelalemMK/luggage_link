import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Helmet } from "react-helmet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertShipmentSchema, type InsertShipment } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ETHIOPIA_CITIES = [
  "Addis Ababa",
  "Dire Dawa",
  "Mekelle",
  "Gondar",
  "Hawassa",
  "Bahir Dar",
  "Adama",
  "Jimma",
  "Harar",
  "Dessie",
];

const PACKAGE_TYPES = [
  "Clothing & Textiles",
  "Electronics",
  "Documents",
  "Food & Spices",
  "Medicine & Healthcare",
  "Household Items",
  "Books & Educational",
  "Other",
];

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
];

export default function PostRequestPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<InsertShipment>({
    resolver: zodResolver(insertShipmentSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertShipment) => {
      const res = await apiRequest("POST", "/api/shipments", data);
      return res.json();
    },
    onSuccess: (shipment) => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipments/my"] });
      toast({
        title: "Shipment submitted!",
        description: `Your tracking number is ${shipment.trackingNumber}`,
      });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to submit shipment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <>
      <Helmet>
        <title>Ship a Package — LuggageLink</title>
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow bg-gray-50 py-10">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Ship a Package to Ethiopia</h1>
              <p className="text-gray-500 mt-1">
                Fill in the details below and we'll get back to you with pickup scheduling.
              </p>
            </div>

            <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-8">
              {/* Sender Info */}
              <section className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Sender Information (US)</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="senderName">Full Name</Label>
                    <Input id="senderName" {...register("senderName")} placeholder="Jane Smith" />
                    {errors.senderName && <p className="text-red-500 text-xs mt-1">{errors.senderName.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="senderPhone">Phone Number</Label>
                    <Input id="senderPhone" {...register("senderPhone")} placeholder="+1 (555) 000-0000" />
                    {errors.senderPhone && <p className="text-red-500 text-xs mt-1">{errors.senderPhone.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="senderEmail">Email Address</Label>
                    <Input id="senderEmail" type="email" {...register("senderEmail")} placeholder="jane@example.com" />
                    {errors.senderEmail && <p className="text-red-500 text-xs mt-1">{errors.senderEmail.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="pickupAddress">Street Address</Label>
                    <Input id="pickupAddress" {...register("pickupAddress")} placeholder="123 Main St" />
                    {errors.pickupAddress && <p className="text-red-500 text-xs mt-1">{errors.pickupAddress.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="pickupCity">City</Label>
                    <Input id="pickupCity" {...register("pickupCity")} placeholder="New York" />
                    {errors.pickupCity && <p className="text-red-500 text-xs mt-1">{errors.pickupCity.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="pickupState">State</Label>
                    <Select onValueChange={(v) => setValue("pickupState", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.pickupState && <p className="text-red-500 text-xs mt-1">{errors.pickupState.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="pickupZip">ZIP Code</Label>
                    <Input id="pickupZip" {...register("pickupZip")} placeholder="10001" />
                    {errors.pickupZip && <p className="text-red-500 text-xs mt-1">{errors.pickupZip.message}</p>}
                  </div>
                </div>
              </section>

              {/* Recipient Info */}
              <section className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Recipient Information (Ethiopia)</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="recipientName">Full Name</Label>
                    <Input id="recipientName" {...register("recipientName")} placeholder="አበበ ካሳ" />
                    {errors.recipientName && <p className="text-red-500 text-xs mt-1">{errors.recipientName.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="recipientPhone">Phone Number</Label>
                    <Input id="recipientPhone" {...register("recipientPhone")} placeholder="+251 9XX XXX XXX" />
                    {errors.recipientPhone && <p className="text-red-500 text-xs mt-1">{errors.recipientPhone.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="deliveryAddress">Delivery Address</Label>
                    <Input id="deliveryAddress" {...register("deliveryAddress")} placeholder="Bole, near Edna Mall" />
                    {errors.deliveryAddress && <p className="text-red-500 text-xs mt-1">{errors.deliveryAddress.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="deliveryCity">City</Label>
                    <Select onValueChange={(v) => setValue("deliveryCity", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        {ETHIOPIA_CITIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.deliveryCity && <p className="text-red-500 text-xs mt-1">{errors.deliveryCity.message}</p>}
                  </div>
                </div>
              </section>

              {/* Package Details */}
              <section className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Package Details</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="packageType">Package Type</Label>
                    <Select onValueChange={(v) => setValue("packageType", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {PACKAGE_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.packageType && <p className="text-red-500 text-xs mt-1">{errors.packageType.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.1"
                      min="0.1"
                      {...register("weight", { valueAsNumber: true })}
                      placeholder="2.5"
                    />
                    {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="declaredValue">Declared Value (USD)</Label>
                    <Input
                      id="declaredValue"
                      type="number"
                      step="1"
                      min="0"
                      {...register("declaredValue", { valueAsNumber: true })}
                      placeholder="100"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="itemsDescription">Contents Description</Label>
                    <Textarea
                      id="itemsDescription"
                      {...register("itemsDescription")}
                      placeholder="Describe what's inside (e.g. 3 shirts, 2 pairs of shoes, 1 book)"
                      rows={3}
                    />
                    {errors.itemsDescription && <p className="text-red-500 text-xs mt-1">{errors.itemsDescription.message}</p>}
                  </div>
                </div>
              </section>

              <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
                {mutation.isPending ? "Submitting..." : "Submit Shipment Request"}
              </Button>
            </form>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
