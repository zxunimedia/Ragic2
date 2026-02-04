import Link from "next/link";
import { Mail, Linkedin, Facebook } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-bg-secondary border-t border-border-color py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="lg:col-span-2">
            <h3 className="text-xl font-bold text-text-primary mb-4">李孟居產業整合平台</h3>
            <p className="text-text-muted max-w-sm mb-6">
              國防科技與碳基材料產業整合專家，致力於推動台灣國防產業自主研發與全球供應鏈佈局。
            </p>
            <div className="flex gap-4">
              {[
                { icon: <Linkedin size={20} />, href: "#", title: "LinkedIn" },
                { icon: <Facebook size={20} />, href: "#", title: "Facebook" },
              ].map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className="w-11 h-11 flex items-center justify-center bg-bg-card border border-border-color rounded-xl text-text-secondary hover:border-gold-primary hover:bg-gold-primary/10 hover:text-gold-primary transition-all"
                  title={social.title}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[1rem] font-bold text-text-primary mb-6">快速連結</h4>
            <ul className="space-y-4">
              {[
                { name: "關於李孟居", href: "/about" },
                { name: "顧問服務", href: "/services" },
                { name: "媒體報導", href: "/media" },
                { name: "部落格", href: "/blog" },
              ].map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-[0.9rem] text-text-secondary hover:text-gold-primary transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[1rem] font-bold text-text-primary mb-6">聯繫資訊</h4>
            <div className="space-y-4">
              <a 
                href="mailto:contact@example.com" 
                className="flex items-center gap-3 text-[0.9rem] text-text-secondary hover:text-gold-primary transition-colors"
              >
                <Mail size={18} className="text-gold-primary" />
                contact@example.com
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-border-color flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[0.85rem] text-text-muted">
            © {new Date().getFullYear()} 李孟居產業整合平台．保留所有權利。
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-[0.85rem] text-text-muted hover:text-gold-primary transition-colors">
              隱私權政策
            </Link>
            <Link href="/terms" className="text-[0.85rem] text-text-muted hover:text-gold-primary transition-colors">
              服務條款
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
