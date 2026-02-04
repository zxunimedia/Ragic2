'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, User, Camera } from 'lucide-react';

function FieldVisitContent() {
  const searchParams = useSearchParams();
  const visitId = searchParams.get('id');
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (visitId) loadDetail(); }, [visitId]);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/field-visits/${visitId}`);
      const result = await res.json();
      if (result.success) setDetail(result.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-TW');

  if (!visitId) return <div className="p-8 text-center"><p>缺少訪視 ID</p><Link href="/field-visits" className="text-blue-600">返回</Link></div>;
  if (loading) return <div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>;
  if (!detail) return <div className="p-8 text-center"><p>找不到記錄</p><Link href="/field-visits" className="text-blue-600">返回</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/field-visits" className="inline-flex items-center text-blue-600 mb-4"><ArrowLeft className="w-4 h-4 mr-2" />返回</Link>
      <div className="bg-white rounded-lg shadow p-6 mb-4">
        <h1 className="text-2xl font-bold mb-4">訪視詳情</h1>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2"><Calendar className="w-5 h-5 text-gray-400" /><span>{formatDate(detail.visit_date)}</span></div>
          <div className="flex items-center space-x-2"><User className="w-5 h-5 text-gray-400" /><span>{detail.contacts?.name || '-'}</span></div>
          {detail.location && <div className="flex items-center space-x-2"><MapPin className="w-5 h-5 text-gray-400" /><span>{detail.location}</span></div>}
        </div>
        {detail.notes && <div className="mt-4"><h3 className="font-medium mb-2">備註</h3><p className="text-gray-600">{detail.notes}</p></div>}
      </div>
      {detail.field_visit_photos?.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="font-semibold mb-4 flex items-center"><Camera className="w-5 h-5 mr-2" />照片</h2>
          <div className="grid grid-cols-3 gap-4">
            {detail.field_visit_photos.map((p: any) => <img key={p.id} src={p.photo_url} className="rounded h-32 w-full object-cover" />)}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FieldVisitDetailPage() {
  return <Suspense fallback={<div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>}><FieldVisitContent /></Suspense>;
}
