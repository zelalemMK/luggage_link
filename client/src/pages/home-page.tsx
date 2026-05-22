import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/sections/hero-section";
import { HowItWorks } from "@/components/sections/how-it-works";
import { SafetyInfo } from "@/components/sections/safety-info";
import { Helmet } from "react-helmet";

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>LuggageLink — Ship Packages from the US to Ethiopia</title>
        <meta
          name="description"
          content="LuggageLink is your trusted shipping partner for sending packages from the United States to Ethiopia. Door-to-door delivery, real-time tracking, customs handled."
        />
      </Helmet>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow">
          <HeroSection />
          <HowItWorks />
          <SafetyInfo />
        </main>
        <Footer />
      </div>
    </>
  );
}
