'use client';

"use client";

import { useState, useEffect } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";

interface NewsItem {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  link: string;
}

export function NewsSection() {
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch("/api/news");
        const data = await res.json();
        if (data.success) {
          setNews(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch news:", error);
      }
    };
    fetchNews();
  }, []);

  return (
    <section className="py-24 md:py-32 bg-bg-primary">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div className="max-w-xl">
            <span className="inline-block text-[0.875rem] font-semibold text-gold-primary uppercase tracking-[3px] mb-4">
              LATEST UPDATES
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-text-primary mb-4">
              最新消息與媒體報導
            </h2>
            <p className="text-text-secondary leading-relaxed">
              追蹤李孟居在國防科技、無人機供應鏈與智慧材料領域的最新動態與深度洞察。
            </p>
          </div>
          <Link
            href="/media"
            className="w-14 h-14 rounded-full bg-gold-primary flex items-center justify-center text-bg-primary hover:bg-gold-light hover:translate-x-1 transition-all shadow-lg shadow-gold-primary/20 shrink-0"
          >
            <ChevronRight size={24} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <Link
              key={item.id}
              href={item.link}
              className="group flex flex-col p-8 bg-bg-card border border-border-color rounded-[20px] hover:border-gold-primary/30 hover:bg-bg-card-hover hover:-translate-y-1.5 transition-all duration-300 shadow-xl shadow-black/30"
            >
              <div className="text-[0.85rem] font-bold text-gold-primary mb-3">
                {new Date(item.date).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <h3 className="text-[1.05rem] font-bold text-text-primary leading-relaxed mb-4 group-hover:text-gold-primary transition-colors">
                {item.title}
              </h3>
              <p className="text-[0.92rem] text-text-secondary leading-relaxed flex-1">
                {item.excerpt}
              </p>
              <div className="mt-6 text-[0.86rem] font-bold text-gold-primary flex items-center gap-2">
                閱讀全文
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
