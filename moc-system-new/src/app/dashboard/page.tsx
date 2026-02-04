"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { LayoutShell } from '@/components/layout-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, TrendingUp, AlertTriangle, CheckCircle, BarChart3 } from 'lucide-react';

interface Project {
  id: string;
  project_code: string;
  project_name: string;
  organization: string;
  approved_amount: number;
}

interface KeyResult {
  id: string;
  project_id: string;
  status: string;
  deadline: string;
  actual_amount: number;
}

interface ProjectStats {
  project: Project;
  keyResults: KeyResult[];
  completionRate: number;
  budgetRate: number;
  delayedCount: number;
  normalCount: number;
}

export default function DashboardPage() {
  const { profile, isAdmin } = useAuth();
  const [stats, setStats] = useState<ProjectStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [profile]);

  async function loadStats() {
    try {
      let projectQuery = supabase.from('projects').select('*');
      
      if (!isAdmin && profile?.project_id) {
        projectQuery = projectQuery.eq('id', profile.project_id);
      }

      const { data: projects } = await projectQuery;
      if (!projects) {
        setLoading(false);
        return;
      }

      const projectStats: ProjectStats[] = [];
      const today = new Date().toISOString().split('T')[0];

      for (const project of projects) {
        const { data: keyResults } = await supabase
          .from('key_results')
          .select('*')
          .eq('project_id', project.id);

        const krs = keyResults || [];
        const completed = krs.filter(kr => kr.status === '已完成').length;
        const completionRate = krs.length > 0 ? (completed / krs.length) * 100 : 0;
        
        const actualTotal = krs.reduce((sum, kr) => sum + (kr.actual_amount || 0), 0);
        const budgetRate = project.approved_amount > 0 
          ? (actualTotal / project.approved_amount) * 100 
          : 0;

        const delayedCount = krs.filter(kr => 
          kr.deadline < today && kr.status !== '已完成'
        ).length;
        const normalCount = krs.length - delayedCount;

        projectStats.push({
          project,
          keyResults: krs,
          completionRate,
          budgetRate,
          delayedCount,
          normalCount
        });
      }

      setStats(projectStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalDelayed = stats.reduce((sum, s) => sum + s.delayedCount, 0);
  const totalNormal = stats.reduce((sum, s) => sum + s.normalCount, 0);
  const avgCompletion = stats.length > 0 
    ? stats.reduce((sum, s) => sum + s.completionRate, 0) / stats.length 
    : 0;

  if (loading) {
    return (
      <LayoutShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold text-zinc-900">儀表板</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">計畫總數</CardTitle>
              <BarChart3 className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">預警統計</CardTitle>
              <AlertTriangle className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <span className="text-red-600 font-bold text-lg">{totalDelayed} 落後</span>
                <span className="text-zinc-300">/</span>
                <span className="text-green-600 font-bold text-lg">{totalNormal} 正常</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">平均達成率</CardTitle>
              <TrendingUp className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{avgCompletion.toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>計畫執行概況</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>計畫名稱</TableHead>
                  <TableHead>執行單位</TableHead>
                  <TableHead className="text-center">達成率</TableHead>
                  <TableHead className="text-center">經費執行率</TableHead>
                  <TableHead className="text-center">狀態</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-zinc-500 py-8">
                      尚無計畫資料
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.map(({ project, completionRate, budgetRate, delayedCount }) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.project_name}</TableCell>
                      <TableCell>{project.organization}</TableCell>
                      <TableCell className="text-center">{completionRate.toFixed(1)}%</TableCell>
                      <TableCell className="text-center">{budgetRate.toFixed(1)}%</TableCell>
                      <TableCell className="text-center">
                        {delayedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                            落後
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            正常
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
}
