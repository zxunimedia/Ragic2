'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, MapPin, Calendar, User, Camera, Upload, X, AlertCircle } from 'lucide-react';
import type { FieldVisitInsert, Customer, Employee } from '@/types/field-visits';

export default function NewFieldVisitPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [farmers, setFarmers] = useState<Customer[]>([]);
  const [inspectors, setInspectors] = useState<Employee[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [photoList, setPhotoList] = useState<File[]>([]);

  const [formData, setFormData] = useState<FieldVisitInsert>({
    visit_date: new Date().toISOString().split('T')[0], // 今日日期
    farmer_id: '',
    location: '',
    crop_status: '',
    notes: '',
    inspector_id: '',
    inspector_signature: '',
    status: 'pending',
    weather_conditions: '',
    soil_condition: '',
    pest_disease_observed: '',
    growth_stage: '',
    recommendations: '',
    next_visit_date: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // 载入农户和访视员列表
  useEffect(() => {
    loadFarmers();
    loadInspectors();
  }, []);

  const loadFarmers = async () => {
    try {
      const response = await fetch('/api/contacts?type=customer');
      const result = await response.json();
      
      if (result.success) {
        setFarmers(result.data || []);
      }
    } catch (error) {
      console.error('Error loading farmers:', error);
    }
  };

  const loadInspectors = async () => {
    try {
      const response = await fetch('/api/contacts?type=employee');
      const result = await response.json();
      
      if (result.success) {
        setInspectors(result.data || []);
      }
    } catch (error) {
      console.error('Error loading inspectors:', error);
    }
  };

  // 处理表单输入
  const handleInputChange = (field: keyof FieldVisitInsert, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // 清除相关错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // 处理照片上传
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newPhotos = Array.from(files).filter(file => {
        // 检查文件类型
        if (!file.type.startsWith('image/')) {
          alert('只支持图片文件');
          return false;
        }
        // 检查文件大小（5MB限制）
        if (file.size > 5 * 1024 * 1024) {
          alert('文件大小不能超过5MB');
          return false;
        }
        return true;
      });
      
      setPhotoList(prev => [...prev, ...newPhotos]);
    }
  };

  // 删除照片
  const removePhoto = (index: number) => {
    setPhotoList(prev => prev.filter((_, i) => i !== index));
  };

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.visit_date) {
      newErrors.visit_date = '请选择访视日期';
    }

    if (!formData.farmer_id) {
      newErrors.farmer_id = '请选择农户';
    }

    if (!formData.location?.trim()) {
      newErrors.location = '请填写访视地点';
    }

    if (!formData.inspector_id) {
      newErrors.inspector_id = '请选择访视员';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表单
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // 先创建访视记录
      const visitResponse = await fetch('/api/field-visits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const visitResult = await visitResponse.json();

      if (!visitResult.success) {
        alert('创建访视记录失败：' + visitResult.error);
        return;
      }

      const visitId = visitResult.data.id;

      // 如果有照片，上传照片
      if (photoList.length > 0) {
        setUploadingPhotos(true);
        
        for (const photo of photoList) {
          const formData = new FormData();
          formData.append('photo', photo);
          formData.append('photo_name', photo.name);
          formData.append('photo_type', 'crop');

          const photoResponse = await fetch(`/api/field-visits/${visitId}/photos`, {
            method: 'POST',
            body: formData,
          });

          const photoResult = await photoResponse.json();

          if (!photoResult.success) {
            console.error('Failed to upload photo:', photoResult.error);
          }
        }
        
        setUploadingPhotos(false);
      }

      // 跳转到详情页面
      router.push(`/field-visits/${visitId}`);
    } catch (error) {
      console.error('Error creating field visit:', error);
      alert('创建失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 获取选中农户的名称
  const getSelectedFarmerName = () => {
    const farmer = farmers.find(f => f.id === formData.farmer_id);
    return farmer ? farmer.contact_name : '';
  };

  // 获取选中访视员的名称
  const getSelectedInspectorName = () => {
    const inspector = inspectors.find(e => e.id === formData.inspector_id);
    return inspector ? `${inspector.first_name} ${inspector.last_name}` : '';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link
            href="/field-visits"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回访视记录列表
          </Link>
        </div>

        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MapPin className="w-8 h-8 text-green-600" />
            新增田间访视记录
          </h1>
          <p className="mt-2 text-gray-600">创建新的田间访视记录</p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">基本信息</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 访视日期 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    访视日期 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="date"
                      value={formData.visit_date}
                      onChange={(e) => handleInputChange('visit_date', e.target.value)}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                        errors.visit_date ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                  </div>
                  {errors.visit_date && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.visit_date}
                    </p>
                  )}
                </div>

                {/* 状态 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="pending">待审核</option>
                    <option value="completed">已完成</option>
                  </select>
                </div>
              </div>

              {/* 农户 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  农户 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={formData.farmer_id}
                    onChange={(e) => handleInputChange('farmer_id', e.target.value)}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errors.farmer_id ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">请选择农户</option>
                    {farmers.map((farmer) => (
                      <option key={farmer.id} value={farmer.id}>
                        {farmer.contact_name}
                        {farmer.company_name && ` - ${farmer.company_name}`}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.farmer_id && (
                  <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.farmer_id}
                  </p>
                )}
              </div>

              {/* 访视地点 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  访视地点 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="请输入访视地点"
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errors.location ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.location && (
                  <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.location}
                  </p>
                )}
              </div>

              {/* 作物状态 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">作物状态</label>
                <select
                  value={formData.crop_status}
                  onChange={(e) => handleInputChange('crop_status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">请选择作物状态</option>
                  <option value="优秀">优秀</option>
                  <option value="良好">良好</option>
                  <option value="需要关注">需要关注</option>
                  <option value="差">差</option>
                </select>
              </div>

              {/* 访视员 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  访视员 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={formData.inspector_id}
                    onChange={(e) => handleInputChange('inspector_id', e.target.value)}
                    className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                      errors.inspector_id ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option value="">请选择访视员</option>
                    {inspectors.map((inspector) => (
                      <option key={inspector.id} value={inspector.id}>
                        {inspector.first_name} {inspector.last_name} - {inspector.department}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.inspector_id && (
                  <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.inspector_id}
                  </p>
                )}
              </div>

              {/* 备注 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={4}
                  placeholder="请输入访视备注"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* 农业信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">农业信息</h2>
            </div>
            <div className="p-6 space-y-4">
              {/* 天气状况 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">天气状况</label>
                <textarea
                  value={formData.weather_conditions}
                  onChange={(e) => handleInputChange('weather_conditions', e.target.value)}
                  rows={2}
                  placeholder="请描述天气状况，如：晴朗、温度适宜、无风等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* 土壤状况 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">土壤状况</label>
                <textarea
                  value={formData.soil_condition}
                  onChange={(e) => handleInputChange('soil_condition', e.target.value)}
                  rows={2}
                  placeholder="请描述土壤状况，如：湿度适中、pH值良好等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* 病虫害观察 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">病虫害观察</label>
                <textarea
                  value={formData.pest_disease_observed}
                  onChange={(e) => handleInputChange('pest_disease_observed', e.target.value)}
                  rows={2}
                  placeholder="请描述观察到的问题，如：虫害情况、病害症状等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* 生长阶段 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">生长阶段</label>
                <input
                  type="text"
                  value={formData.growth_stage}
                  onChange={(e) => handleInputChange('growth_stage', e.target.value)}
                  placeholder="请描述当前生长阶段，如：开花期、结果期等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* 建议措施 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">建议措施</label>
                <textarea
                  value={formData.recommendations}
                  onChange={(e) => handleInputChange('recommendations', e.target.value)}
                  rows={3}
                  placeholder="请描述建议措施，如：施肥建议、病虫害防治措施等"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* 下次访视日期 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">下次访视日期</label>
                <input
                  type="date"
                  value={formData.next_visit_date}
                  onChange={(e) => handleInputChange('next_visit_date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* 照片上传 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Camera className="w-5 h-5" />
                照片上传
              </h2>
            </div>
            <div className="p-6">
              {/* 上传按钮 */}
              <div className="mb-4">
                <label className="block">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      点击上传照片或拖拽文件到此处
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      支持 JPG、PNG、WebP 格式，单个文件最大 5MB
                    </p>
                  </div>
                </label>
              </div>

              {/* 照片预览 */}
              {photoList.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-700">待上传照片 ({photoList.length} 张)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {photoList.map((photo, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={URL.createObjectURL(photo)}
                            alt={photo.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-gray-600 mt-1 truncate">
                          {photo.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-4">
            <Link
              href="/field-visits"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              取消
            </Link>
            <button
              type="submit"
              disabled={loading || uploadingPhotos}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? '创建中...' : uploadingPhotos ? '上传照片中...' : '创建访视记录'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
