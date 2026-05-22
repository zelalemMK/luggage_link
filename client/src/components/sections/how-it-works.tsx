import { ClipboardList, Truck, Plane, Home } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      title: "1. Submit Your Shipment",
      description:
        "Fill out our simple online form with sender details, recipient info in Ethiopia, and package specifics. Get an instant price quote.",
      icon: <ClipboardList className="h-6 w-6" />,
    },
    {
      title: "2. We Pick It Up",
      description:
        "Schedule a pickup from your US address. Our team comes to you, packages your items securely, and handles all customs documentation.",
      icon: <Truck className="h-6 w-6" />,
    },
    {
      title: "3. In Transit",
      description:
        "Your package is flown to Ethiopia. Track every step in real time with your tracking number — from US departure to Addis Ababa arrival.",
      icon: <Plane className="h-6 w-6" />,
    },
    {
      title: "4. Delivered to the Door",
      description:
        "Our local team in Ethiopia delivers directly to your recipient's address. You'll get a confirmation once delivery is complete.",
      icon: <Home className="h-6 w-6" />,
    },
  ];

  return (
    <div className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:text-center">
          <h2 className="text-base text-primary-600 font-semibold tracking-wide uppercase">
            How It Works
          </h2>
          <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Simple, Reliable Shipping
          </p>
          <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
            We handle everything from pickup in the US to delivery in Ethiopia
          </p>
        </div>

        <div className="mt-12">
          <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10">
            {steps.map((step) => (
              <div key={step.title} className="relative">
                <dt>
                  <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white">
                    {step.icon}
                  </div>
                  <p className="ml-16 text-lg leading-6 font-medium text-gray-900">
                    {step.title}
                  </p>
                </dt>
                <dd className="mt-2 ml-16 text-base text-gray-500">
                  {step.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
