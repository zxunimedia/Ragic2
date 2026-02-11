'use client';

"use client";

import { useState, useEffect } from "react";
import { Layers, Monitor, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Service {
  id: number;
  icon: string;
  title: string;
  description: string;
  link: string;
}

const iconMap: Record<string, React.ReactNode> = {
  Strategy: <Layers size={32} />,
  Monitor: <Monitor size={32} />,
  Global: <Globe size={32} />,
};

export function ServicesSection() {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services");
        const data = await res.json();
        if (data.success) {
          setServices(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch services:", error);
      }
    };
    fetchServices();
  }, []);

  return (
    <section className="py-24 md:py-32 bg-bg-secondary">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <span className="inline-block text-[0.875rem] font-semibold text-gold-primary uppercase tracking-[3px] mb-4">
            OUR SERVICES
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-text-primary mb-6">
            專業顧問服務
          </h2>
          <p className="text-lg text-text-secondary">
            提供全方位的國防產業整合服務，從策略規劃到技術執行，協助客戶在無人機國防供應鏈、碳基材料與國土安全監控等領域精準佈局。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="group bg-bg-card border border-border-color rounded-2xl p-8 text-center hover:border-gold-primary hover:-translate-y-2 transition-all duration-300 shadow-xl shadow-black/20"
            >
              <div className="w-20 h-20 flex items-center justify-center bg-gold-primary/10 rounded-full mx-auto mb-6 group-hover:bg-gold-primary group-hover:text-bg-primary text-gold-primary transition-all duration-300">
                {iconMap[service.icon] || <Layers size={32} />}
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-4">{service.title}</h3>
              <p className="text-text-secondary leading-relaxed mb-8 h-20">
                {service.description}
              </p>
              <Link
                href={service.link}
                className="inline-flex items-center gap-2 text-[0.9rem] font-bold text-gold-primary hover:gap-3 transition-all"
              >
                了解更多
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
