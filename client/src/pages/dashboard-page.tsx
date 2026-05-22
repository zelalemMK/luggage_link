import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Package, Plus, ArrowRight } from "lucide-react";
import type { Shipment } from "@shared/schema";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  picked_up: "bg-blue-100 text-blue-800",
  in_transit: "bg-indigo-100 text-indigo-800",
  arrived: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Pickup",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  arrived: "Arrived in Ethiopia",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function DashboardPage() {
  const { data: shipments, isLoading } = useQuery<Shipment[]>({
    queryKey: ["/api/shipments/my"],
  });

  return (
    <>
      <Helmet>
        <title>My Shipments — LuggageLink</title>
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow bg-gray-50 py-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-2xl font-bold text-gray-900">My Shipments</h1>
              <Link href="/ship">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Shipment
                </Button>
              </Link>
            </div>

            {isLoading && (
              <div className="text-center py-16 text-gray-500">Loading shipments...</div>
            )}

            {!isLoading && (!shipments || shipments.length === 0) && (
              <div className="text-center py-16 bg-white rounded-lg border border-dashed border-gray-300">
                <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No shipments yet</h3>
                <p className="text-gray-500 mt-1">Start by creating your first shipment to Ethiopia.</p>
                <Link href="/ship">
                  <Button className="mt-6">
                    <Plus className="h-4 w-4 mr-2" />
                    Ship a Package
                  </Button>
                </Link>
              </div>
            )}

            {shipments && shipments.length > 0 && (
              <div className="space-y-4">
                {shipments.map((shipment) => (
                  <div
                    key={shipment.id}
                    className="bg-white rounded-lg border border-gray-200 p-5 flex items-center justify-between"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-sm font-semibold text-gray-900">
                          {shipment.trackingNumber}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            STATUS_COLORS[shipment.status ?? "pending"]
                          }`}
                        >
                          {STATUS_LABELS[shipment.status ?? "pending"]}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        To: <span className="font-medium">{shipment.recipientName}</span>
                        {" · "}
                        {shipment.deliveryCity}, Ethiopia
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {shipment.weight} kg · {shipment.packageType}
                        {" · "}
                        Submitted {new Date(shipment.createdAt!).toLocaleDateString()}
                      </p>
                    </div>
                    <Link href={`/track?q=${shipment.trackingNumber}`}>
                      <Button variant="ghost" size="sm" className="ml-4 flex-shrink-0">
                        Track
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
