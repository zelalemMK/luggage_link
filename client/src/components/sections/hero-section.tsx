import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Package, Search } from "lucide-react";

export function HeroSection() {
  const { user } = useAuth();

  return (
    <div className="relative bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
          <svg
            className="hidden lg:block absolute right-0 inset-y-0 h-full w-48 text-white transform translate-x-1/2"
            fill="currentColor"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points="50,0 100,0 50,100 0,100" />
          </svg>
          <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
            <div className="sm:text-center lg:text-left">
              <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl mb-6">
                <div className="relative h-[1.3em]">
                  <span
                    className="absolute inset-0 text-primary-600 opacity-0 animate-fade-in-out"
                    style={{ fontFamily: "Nyala, serif" }}
                  >
                    ሻንጣ ወደ ኢትዮጵያ ይላኩ
                  </span>
                  <span className="absolute inset-0 text-primary-600 animate-fade-out-in">
                    Ship to Ethiopia
                  </span>
                </div>
              </h1>
              <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                LuggageLink is your trusted logistics partner for shipping packages
                from the US to Ethiopia. We handle pickup, customs, and door-to-door
                delivery — so you don't have to.
              </p>
              <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start gap-4">
                <Link href={user ? "/ship" : "/auth"}>
                  <Button className="w-full py-3 px-8 md:py-4 md:text-lg md:px-10">
                    <Package className="mr-2 h-5 w-5" />
                    Ship a Package
                  </Button>
                </Link>
                <Link href="/track">
                  <Button
                    variant="outline"
                    className="mt-3 sm:mt-0 w-full py-3 px-8 md:py-4 md:text-lg md:px-10"
                  >
                    <Search className="mr-2 h-5 w-5" />
                    Track a Shipment
                  </Button>
                </Link>
              </div>
              <div className="mt-6 flex items-center gap-6 text-sm text-gray-500 sm:justify-center lg:justify-start">
                <span className="flex items-center gap-1">
                  <span className="text-green-600 font-semibold">✓</span> Door-to-door delivery
                </span>
                <span className="flex items-center gap-1">
                  <span className="text-green-600 font-semibold">✓</span> Real-time tracking
                </span>
                <span className="flex items-center gap-1">
                  <span className="text-green-600 font-semibold">✓</span> Customs handled
                </span>
              </div>
            </div>
          </main>
        </div>
      </div>
      <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
        <img
          className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full"
          src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80"
          alt="Cargo packages being shipped"
        />
      </div>
    </div>
  );
}
