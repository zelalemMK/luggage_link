import { Shield, MapPin, Headphones, FileCheck, Clock, DollarSign } from "lucide-react";

export function SafetyInfo() {
  const features = [
    {
      icon: <FileCheck size={24} className="text-black" />,
      title: "Customs Handled",
      description:
        "We manage all customs paperwork and import documentation, so your package clears Ethiopian customs without delays.",
    },
    {
      icon: <MapPin size={24} className="text-black" />,
      title: "Real-Time Tracking",
      description:
        "Follow your shipment every step of the way — from US pickup through transit and all the way to delivery in Ethiopia.",
    },
    {
      icon: <Shield size={24} className="text-black" />,
      title: "Insured Shipments",
      description:
        "All packages are insured up to their declared value. Ship with confidence knowing your goods are protected.",
    },
    {
      icon: <DollarSign size={24} className="text-black" />,
      title: "Transparent Pricing",
      description:
        "No hidden fees. Pricing is calculated upfront based on weight and dimensions — what you see is what you pay.",
    },
    {
      icon: <Clock size={24} className="text-black" />,
      title: "Reliable Timelines",
      description:
        "Standard delivery in 7–14 days. We give you accurate estimated delivery dates and keep you updated throughout.",
    },
    {
      icon: <Headphones size={24} className="text-black" />,
      title: "Dedicated Support",
      description:
        "Our team is available to help with any questions — before, during, and after your shipment arrives.",
    },
  ];

  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-base font-semibold text-primary-600 tracking-wide uppercase">
            Why Choose Us
          </h2>
          <p className="mt-1 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Built for the US–Ethiopia Corridor
          </p>
          <p className="max-w-xl mt-5 mx-auto text-xl text-gray-500">
            We specialize exclusively in US-to-Ethiopia shipping — no one knows this route better.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="pt-6">
              <div className="flow-root bg-white rounded-lg px-6 pb-8">
                <div className="-mt-6">
                  <span className="inline-flex items-center justify-center p-3 bg-primary-500 rounded-md shadow-lg">
                    {feature.icon}
                  </span>
                  <h3 className="mt-8 text-lg font-medium text-gray-900 tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-5 text-base text-gray-500">{feature.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
