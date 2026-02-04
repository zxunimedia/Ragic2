import { Globe, Layers, ShieldCheck } from "lucide-react";

export function DefenseSection() {
  return (
    <section className="py-24 md:py-32 bg-bg-secondary relative overflow-hidden">
      {/* Grid Background */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(var(--color-gold-primary) 1px, transparent 1px), linear-gradient(90deg, var(--color-gold-primary) 1px, transparent 1px)', backgroundSize: '50px 50px' }} 
      />
      
      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div>
              <span className="inline-block text-[0.875rem] font-semibold text-gold-primary uppercase tracking-[3px] mb-4">
                OUR VISION
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-text-primary mb-6">
                國防自主研發領航
              </h2>
              <p className="text-lg text-text-secondary leading-relaxed">
                深耕在地、放眼國際，整合無人機、碳基材料與 AI 國防應用資源，協助政府與企業打造具備國際競爭力的國防產業生態系。
              </p>
            </div>

            <div className="space-y-6">
              {[
                {
                  icon: <Globe className="text-gold-primary" size={24} />,
                  title: "連結國內外頂尖研發團隊與供應鏈",
                  desc: "建立跨國合作網路，整合最前沿技術資源",
                },
                {
                  icon: <Layers className="text-gold-primary" size={24} />,
                  title: "以系統性視角規劃無人機與感測網路",
                  desc: "從整體架構出發，確保系統間的無縫整合",
                },
                {
                  icon: <ShieldCheck className="text-gold-primary" size={24} />,
                  title: "結合碳基材料與 AI 強化國防平台韌性",
                  desc: "運用先進材料與智慧系統提升整體防禦能力",
                },
              ].map((feature, i) => (
                <div 
                  key={i}
                  className="flex gap-4 p-5 bg-bg-card border border-border-color rounded-xl hover:border-gold-primary/30 hover:bg-bg-card-hover hover:translate-x-2 transition-all duration-300"
                >
                  <div className="w-12 h-12 flex items-center justify-center bg-gold-primary/10 rounded-xl shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-text-primary mb-1">{feature.title}</h4>
                    <p className="text-[0.9rem] text-text-muted">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="bg-bg-card border border-border-color rounded-2xl p-8 md:p-10 relative">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-gold-primary to-gold-dark rounded-t-2xl" />
              <h3 className="text-2xl font-bold text-text-primary mb-8">核心能力</h3>
              
              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: "年產業經驗", value: "15+" },
                  { label: "合作夥伴", value: "50+" },
                  { label: "完成專案", value: "200+" },
                  { label: "客戶滿意度", value: "98%" },
                ].map((stat, i) => (
                  <div key={i} className="text-center p-6 bg-bg-primary border border-border-color rounded-xl">
                    <div className="text-3xl md:text-4xl font-bold text-gold-primary mb-2">{stat.value}</div>
                    <div className="text-[0.875rem] text-text-muted uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
