'use client';

import { Button } from '@/components/ui/button';
import { FileText, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface MonthlyReportButtonProps {
  projectId: string;
}

export function MonthlyReportButton({ projectId }: MonthlyReportButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    // 跳轉到月報頁面，帶上專案ID參數
    router.push(`/monthly-report?projectId=${projectId}`);
  };

  return (
    <Button 
      variant="outline" 
      onClick={handleClick}
      className="border-green-200 text-green-700 hover:bg-green-50"
    >
      <Calendar className="h-4 w-4 mr-2" />
      查看月報
    </Button>
  );
}