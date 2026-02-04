'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Package, Calendar, Scale } from 'lucide-react';

function PackagingContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (id) loadDetail(); }, [id]);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/packaging/${id}`);
      const result = await res.json();
      if (result.success) setDetail(result.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-TW');

  if (!id) return <div className="p-8 text-center"><p>缺少 ID</p><Link href="/packaging" className="text-blue-600">返回</Link></div>;
  if (loading) return <div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>;
  if (!detail) return <div className="p-8 text-center"><p>找不到記錄</p><Link href="/packaging" className="text-blue-600">返回</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/packaging" className="inline-flex items-center text-blue-600 mb-4"><ArrowLeft className="w-4 h-4 mr-2" />返回</Link>
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-4 flex items-center"><Package className="w-6 h-6 mr-2" />包裝詳情</h1>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2"><Calendar className="w-5 h-5 text-gray-400" /><span>{formatDate(detail.packaging_date || detail.created_at)}</span></div>
          {detail.product_name && <div className="flex items-center space-x-2"><Package className="w-5 h-5 text-gray-400" /><span>{detail.product_name}</span></div>}
          {detail.quantity && <div className="flex items-center space-x-2"><Scale className="w-5 h-5 text-gray-400" /><span>數量：{detail.quantity}</span></div>}
        </div>
        {detail.notes && <div className="mt-4"><h3 className="font-medium mb-2">備註</h3><p className="text-gray-600">{detail.notes}</p></div>}
      </div>
    </div>
  );
}

export default function PackagingDetailPage() {
  return <Suspense fallback={<div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>}><PackagingContent /></Suspense>;
}
