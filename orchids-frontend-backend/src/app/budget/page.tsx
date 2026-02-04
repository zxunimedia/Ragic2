'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Calculator, TrendingUp, FileText } from 'lucide-react';
import { BudgetTable } from '@/components/BudgetTable';
import { AddBudgetItemDialog } from '@/components/AddBudgetItemDialog';
import { BudgetSummary } from '@/components/BudgetSummary';
import { MonthlyReportButton } from '@/components/MonthlyReportButton';
import { supabaseService } from '@/lib/supabase-enhanced';
import { Database } from '@/types/database';

interface Project {
  id: string;
  name: string;
  description: string | null;
}

interface BudgetItem {
  id: string;
  project_id: string;
  category: '人事費' | '業務費' | '雜支';
  item_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export default function BudgetPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [budgetSummary, setBudgetSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);

  // 獲取專案列表
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const result = await supabaseService.getProjects();
        if (result.success && result.data) {
          setProjects(result.data);
          // 自動選擇第一個專案
          if (result.data.length > 0 && !selectedProjectId) {
            setSelectedProjectId(result.data[0].id);
          }
        }
      } catch (error) {
        console.error('獲取專案列表失敗:', error);
      }
    };

    fetchProjects();
  }, []);

  // 當選擇專案時，獲取預算項目
  useEffect(() => {
    if (selectedProjectId) {
      fetchBudgetItems();
      fetchBudgetSummary();
    }
  }, [selectedProjectId]);

  const fetchBudgetItems = async () => {
    if (!selectedProjectId) return;
    
    setLoading(true);
    try {
      const result = await supabaseService.getBudgetItems(selectedProjectId);
      if (result.success && result.data) {
        setBudgetItems(result.data);
      }
    } catch (error) {
      console.error('獲取預算項目失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBudgetSummary = async () => {
    if (!selectedProjectId) return;
    
    try {
      const result = await supabaseService.getBudgetSummary(selectedProjectId);
      if (result.success && result.data) {
        setBudgetSummary(result.data);
      }
    } catch (error) {
      console.error('獲取預算統計失敗:', error);
    }
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProjectId(projectId);
  };

  const handleBudgetItemAdded = () => {
    fetchBudgetItems();
    fetchBudgetSummary();
  };

  const handleBudgetItemUpdated = () => {
    fetchBudgetItems();
    fetchBudgetSummary();
  };

  const handleBudgetItemDeleted = () => {
    fetchBudgetItems();
    fetchBudgetSummary();
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Calculator className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">預算管理系統</h1>
            </div>
            {selectedProject && (
              <div className="flex items-center space-x-4">
                <MonthlyReportButton projectId={selectedProjectId} />
                <Button onClick={() => setShowAddDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  新增預算項目
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 專案選擇器 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>選擇專案</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <Select value={selectedProjectId} onValueChange={handleProjectChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="請選擇專案" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{project.name}</span>
                          {project.description && (
                            <span className="text-sm text-gray-500">{project.description}</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedProject && (
                <div className="text-sm text-gray-600">
                  專案 ID: <code className="bg-gray-100 px-2 py-1 rounded">{selectedProjectId.slice(0, 8)}...</code>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {selectedProject ? (
          <>
            {/* 預算統計 */}
            {budgetSummary && (
              <BudgetSummary summary={budgetSummary} projectName={selectedProject.name} />
            )}

            {/* 預算表格 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>預算項目明細</span>
                  <span className="text-sm font-normal text-gray-500">
                    ({budgetItems.length} 個項目)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BudgetTable
                  budgetItems={budgetItems}
                  loading={loading}
                  onItemUpdated={handleBudgetItemUpdated}
                  onItemDeleted={handleBudgetItemDeleted}
                />
              </CardContent>
            </Card>

            {/* 新增預算項目對話框 */}
            <AddBudgetItemDialog
              open={showAddDialog}
              onOpenChange={setShowAddDialog}
              projectId={selectedProjectId}
              onItemAdded={handleBudgetItemAdded}
            />
          </>
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">請選擇專案</h3>
                <p className="text-gray-500">
                  請從上方下拉選單選擇一個專案來查看和管理預算項目。
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}