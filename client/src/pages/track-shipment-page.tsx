import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Helmet } from "react-helmet";
import { useState } from "react";
import { useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Package, CheckCircle, Truck, Plane, Home, XCircle, Clock } from "lucide-react";

interface TrackingResult {
  trackingNumber: string;
  status: string;
  statusNotes: string | null;
  recipientName: string;
  deliveryCity: string;
  estimatedDeliveryDate: string | null;
  createdAt: string;
  updatedAt: string | null;
}

const STATUS_STEPS = [
  { key: "pending", label: "Order Received", icon: Clock },
  { key: "picked_up", label: "Picked Up", icon: Package },
  { key: "in_transit", label: "In Transit", icon: Plane },
  { key: "arrived", label: "Arrived in Ethiopia", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
];

const STATUS_ORDER = ["pending", "picked_up", "in_transit", "arrived", "delivered"];

export default function TrackShipmentPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialQuery = params.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleTrack(trackingNumber?: string) {
    const target = (trackingNumber ?? query).trim().toUpperCase();
    if (!target) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/shipments/track/${target}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const body = await res.json();
        setError(body.message || "Shipment not found.");
      }
    } catch {
      setError("Failed to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Auto-track if URL has ?q=
  useState(() => {
    if (initialQuery) handleTrack(initialQuery);
  });

  const currentStepIndex = result
    ? result.status === "cancelled"
      ? -1
      : STATUS_ORDER.indexOf(result.status)
    : -1;

  return (
    <>
      <Helmet>
        <title>Track Shipment — LuggageLink</title>
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow bg-gray-50 py-12">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Track Your Shipment</h1>
              <p className="text-gray-500 mt-2">
                Enter your tracking number to see the current status of your package.
              </p>
            </div>

            <div className="flex gap-2 mb-8">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. LL-20240115-ABC123"
                className="font-mono uppercase"
                onKeyDown={(e) => e.key === "Enter" && handleTrack()}
              />
              <Button onClick={() => handleTrack()} disabled={loading}>
                <Search className="h-4 w-4 mr-2" />
                {loading ? "Searching..." : "Track"}
              </Button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-700">
                <XCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {result && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="bg-gray-900 text-white px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider">Tracking Number</p>
                      <p className="font-mono text-lg font-bold">{result.trackingNumber}</p>
                    </div>
                    {result.status === "cancelled" ? (
                      <span className="inline-flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        <XCircle className="h-4 w-4" /> Cancelled
                      </span>
                    ) : result.status === "delivered" ? (
                      <span className="inline-flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        <CheckCircle className="h-4 w-4" /> Delivered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                        <Plane className="h-4 w-4" /> In Progress
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-500">Delivering to</p>
                  <p className="font-medium text-gray-900">{result.recipientName}</p>
                  <p className="text-sm text-gray-600">{result.deliveryCity}, Ethiopia</p>
                  {result.estimatedDeliveryDate && (
                    <p className="text-sm text-gray-500 mt-1">
                      Estimated delivery:{" "}
                      <span className="font-medium text-gray-900">
                        {new Date(result.estimatedDeliveryDate).toLocaleDateString()}
                      </span>
                    </p>
                  )}
                </div>

                {result.status !== "cancelled" && (
                  <div className="px-6 py-6">
                    <div className="flex items-center justify-between relative">
                      <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
                      <div
                        className="absolute top-5 left-0 h-0.5 bg-green-500 z-0 transition-all duration-500"
                        style={{
                          width: currentStepIndex >= 0
                            ? `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%`
                            : "0%",
                        }}
                      />
                      {STATUS_STEPS.map((step, i) => {
                        const Icon = step.icon;
                        const done = i <= currentStepIndex;
                        const active = i === currentStepIndex;
                        return (
                          <div key={step.key} className="flex flex-col items-center z-10">
                            <div
                              className={`h-10 w-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                                done
                                  ? "bg-green-500 border-green-500 text-white"
                                  : "bg-white border-gray-300 text-gray-400"
                              } ${active ? "ring-4 ring-green-100" : ""}`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <p className={`text-xs mt-2 text-center max-w-[64px] ${done ? "text-gray-900 font-medium" : "text-gray-400"}`}>
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {result.statusNotes && (
                  <div className="px-6 pb-4">
                    <div className="bg-blue-50 border border-blue-100 rounded px-4 py-3 text-sm text-blue-800">
                      <span className="font-medium">Update: </span>{result.statusNotes}
                    </div>
                  </div>
                )}

                <div className="px-6 pb-4 text-xs text-gray-400">
                  Submitted {new Date(result.createdAt).toLocaleDateString()}
                  {result.updatedAt && ` · Last updated ${new Date(result.updatedAt).toLocaleDateString()}`}
                </div>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
