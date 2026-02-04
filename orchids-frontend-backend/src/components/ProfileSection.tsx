import { Clock, Mail, Star } from "lucide-react";

export function ProfileSection() {
  return (
    <section className="py-24 md:py-32 bg-bg-primary relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
           style={{ 
             backgroundImage: 'radial-gradient(circle at 50% 50%, var(--color-gold-primary) 0%, transparent 55%), linear-gradient(var(--color-gold-primary) 1px, transparent 1px), linear-gradient(90deg, var(--color-gold-primary) 1px, transparent 1px)',
             backgroundSize: '100% 100%, 40px 40px, 40px 40px' 
           }} 
      />

      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative group">
            <div className="relative rounded-2xl overflow-hidden border border-border-color shadow-2xl shadow-black/50 aspect-[4/5]">
                    <img 
                      src="/image_2.png" 
                      alt="李孟居 照片"
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                  />
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-bg-primary/80 backdrop-blur-md border border-gold-primary/30 rounded-full text-center">
                <span className="text-[0.85rem] font-bold text-gold-primary tracking-wide">
                  碳基科技顧問｜無人機國防供應鏈
                </span>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-gold-primary opacity-30" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-gold-primary opacity-30" />
          </div>

          <div className="space-y-8">
            <div>
              <span className="inline-block text-[0.875rem] font-semibold text-gold-primary uppercase tracking-[3px] mb-4">
                ABOUT LI MENG-JU
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-text-primary mb-6">
                碳基科技與無人機國防供應鏈整合顧問
              </h2>
              <div className="space-y-4 mb-8">
                <h3 className="text-2xl font-bold text-text-primary">李孟居 Li Meng-Ju</h3>
                <p className="text-lg text-text-secondary leading-relaxed">
                  專注於無人機國防供應鏈、碳基複合材料與智慧材料應用，長期協助台灣精密製造業與國際主流國防系統商對接，從材料研發、關鍵模組到系統級整合，打造「非紅供應鏈」下的新一代國防產業夥伴。
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {[
                  "無人機國防供應鏈整合",
                  "碳纖維複合材料",
                  "智慧材料與感測網路",
                  "國土安全監控架構",
                  "國際國防合作與策略",
                ].map((tag) => (
                  <span 
                    key={tag}
                    className="px-4 py-1.5 rounded-full border border-gold-primary/40 text-[0.8rem] text-gold-primary font-medium bg-gold-primary/5"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-text-muted leading-relaxed italic border-l-2 border-gold-primary pl-6 py-2">
                從伺服器、網通到無人機與國防 AI，李孟居長期觀察全球供應鏈重整趨勢，協助台灣廠商從「隱形代工王國」升級為具備系統定義能力的國防級夥伴。
              </p>
            </div>

            <div className="space-y-6">
              {[
                {
                  icon: <Clock size={20} />,
                  title: "無人機 × 碳基複材整合路徑規劃",
                  desc: "從結構件、機身到感測模組，協助企業找到切入國防供應鏈的最佳節點。",
                },
                {
                  icon: <Mail size={20} />,
                  title: "國土安全監控與智慧感測架構設計",
                  desc: "整合雷達、EO/IR、無人機與 AI 分析，打造可擴充的國土安全監控系統。",
                },
                {
                  icon: <Star size={20} />,
                  title: "國際國防專案與盟國合作諮詢",
                  desc: "協助廠商理解出口管制、ITAR / EAR 等規範，降低進入國際國防市場的風險。",
                },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="w-10 h-10 flex items-center justify-center bg-gold-primary/10 rounded-full text-gold-primary group-hover:bg-gold-primary group-hover:text-bg-primary transition-all duration-300 shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-text-primary mb-1">{item.title}</h4>
                    <p className="text-[0.9rem] text-text-muted leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
