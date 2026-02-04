'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Phone, Mail, MapPin, Building2, User, Calendar } from 'lucide-react';

function ContactDetailContent() {
  const searchParams = useSearchParams();
  const contactId = searchParams.get('id');
  const [contactDetail, setContactDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (contactId) { loadContactDetail(); }
  }, [contactId]);

  const loadContactDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/contacts/${contactId}`);
      const result = await response.json();
      if (result.success) { setContactDetail(result.data); }
    } catch (error) { console.error('Error:', error); }
    finally { setLoading(false); }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-TW');

  if (!contactId) return <div className="p-8 text-center"><p>缺少聯絡人 ID</p><Link href="/contacts" className="text-blue-600">返回列表</Link></div>;
  if (loading) return <div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>;
  if (!contactDetail) return <div className="p-8 text-center"><p>找不到聯絡人</p><Link href="/contacts" className="text-blue-600">返回列表</Link></div>;

  const { contact } = contactDetail;
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/contacts" className="inline-flex items-center text-blue-600 mb-4"><ArrowLeft className="w-4 h-4 mr-2" />返回</Link>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="p-3 bg-gray-100 rounded-full">
            {contact.type === 'customer' ? <Building2 className="w-6 h-6 text-blue-600" /> : <User className="w-6 h-6 text-green-600" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{contact.name}</h1>
            <p className="text-gray-600">{contact.type === 'customer' ? '客戶' : '員工'} | {contact.code}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {contact.phone && <div className="flex items-center space-x-2"><Phone className="w-5 h-5 text-gray-400" /><span>{contact.phone}</span></div>}
          {contact.email && <div className="flex items-center space-x-2"><Mail className="w-5 h-5 text-gray-400" /><span>{contact.email}</span></div>}
          {contact.address && <div className="flex items-center space-x-2"><MapPin className="w-5 h-5 text-gray-400" /><span>{contact.address}</span></div>}
          <div className="flex items-center space-x-2"><Calendar className="w-5 h-5 text-gray-400" /><span>{formatDate(contact.created_at)}</span></div>
        </div>
      </div>
    </div>
  );
}

export default function ContactDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div></div>}>
      <ContactDetailContent />
    </Suspense>
  );
}
