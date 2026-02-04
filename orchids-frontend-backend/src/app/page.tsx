import { Navbar } from "@/components/Navbar";
import { HeroCarousel } from "@/components/HeroCarousel";
import { DefenseSection } from "@/components/DefenseSection";
import { ProfileSection } from "@/components/ProfileSection";
import { ServicesSection } from "@/components/ServicesSection";
import { NewsSection } from "@/components/NewsSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <HeroCarousel />
      <DefenseSection />
      <ProfileSection />
      <ServicesSection />
      <NewsSection />
      <Footer />
    </main>
  );
}
