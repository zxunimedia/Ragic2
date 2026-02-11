'use client';

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { name: "首頁", href: "/" },
  { name: "客戶管理", href: "/customers" },
  { name: "土地管理", href: "/land" },
  { name: "田間訪視", href: "/field-visits" },
  { name: "預算管理", href: "/budget" },
  { name: "月報系統", href: "/monthly-report" },
  { name: "联絡人管理", href: "/contacts" },
  { name: "包装记录", href: "/packaging" },
  { name: "關於李孟居", href: "/about" },
  { name: "顧問服務", href: "/services" },
  { name: "媒體報導", href: "/media" },
  { name: "影音專區", href: "/videos" },
  { name: "洞察文章", href: "/insights" },
  { name: "部落格", href: "/blog" },
  { name: "合作夥伴", href: "/partners" },
  { name: "聯絡我們", href: "/contact" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top:0 left-0 right-0 h-[72px] z-[1000] transition-all duration-300",
        scrolled ? "bg-bg-primary/95 backdrop-blur-md border-b border-border-color" : "bg-transparent"
      )}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-text-primary tracking-wider">
          李孟居
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="px-4 py-2 text-[0.9rem] font-medium text-text-secondary hover:text-gold-primary hover:bg-gold-primary/10 rounded-lg transition-all"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Right */}
        <div className="hidden lg:flex items-center gap-4">
          <span className="text-[0.9rem] text-text-secondary font-medium">
            <span className="text-gold-primary">Morrison</span>，您好
          </span>
          <button className="px-5 py-2 text-[0.875rem] font-semibold text-gold-primary border border-gold-primary rounded-full hover:bg-gold-primary hover:text-bg-primary transition-all">
            登出
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          className="lg:hidden p-2 text-text-primary"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="lg:hidden absolute top-[72px] left-0 right-0 bg-bg-secondary border-b border-border-color p-6 animate-in slide-in-from-top duration-300">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[0.9rem] font-medium text-text-secondary hover:text-gold-primary"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-border-color flex flex-col gap-4">
              <span className="text-[0.9rem] text-text-secondary font-medium">
                <span className="text-gold-primary">Morrison</span>，您好
              </span>
              <button className="w-full py-3 text-[0.875rem] font-semibold text-gold-primary border border-gold-primary rounded-full hover:bg-gold-primary hover:text-bg-primary transition-all">
                登出
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
