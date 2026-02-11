'use client';

/**
 * 標籤生成組件 - 一鍵生成產品標籤
 * 
 * 功能：
 * 1. 在分裝紀錄完成後生成標籤
 * 2. 支援PNG與PDF格式
 * 3. 支援批量生成
 * 4. 預覽標籤內容
 */

import React, { useState } from 'react';
import { generateAndDownloadLabels, generateLabelsInBatch, generateLabelDataFromRecord } from './label_generation_utils';

interface LabelGenerationModalProps {
  recordId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const LabelGenerationModal: React.FC<LabelGenerationModalProps> = ({
  recordId,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [format, setFormat] = useState<'png' | 'pdf'>('png');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handlePreview = async () => {
    try {
      setIsGenerating(true);
      const data = await generateLabelDataFromRecord(recordId);
      setPreviewData(data);
      setShowPreview(true);
    } catch (error) {
      alert('預覽失敗：' + String(error));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      await generateAndDownloadLabels(recordId, format);
      alert('標籤已成功生成並下載！');
      onSuccess?.();
      onClose();
    } catch (error) {
      alert('生成失敗：' + String(error));
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl w-full max-h-96 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">生成產品標籤</h2>

        {showPreview && previewData ? (
          <div className="mb-6 p-4 border border-gray-300 rounded bg-gray-50">
            <h3 className="text-lg font-semibold mb-4">標籤預覽</h3>
            
            <div className="bg-white p-4 border-2 border-black rounded" style={{ width: '400px', height: '600px' }}>
              {/* 供應商資訊 */}
              <div className="mb-4">
                <p className="text-red-600 font-bold text-sm">供應商名稱</p>
                <p className="text-xs">{previewData.supplier_name}</p>
              </div>

              <div className="mb-4">
                <p className="text-red-600 font-bold text-sm">供應商地址</p>
                <p className="text-xs">{previewData.supplier_address}</p>
              </div>

              <hr className="border-t-4 border-red-600 my-2" />

              {/* 倉庫選擇 */}
              <div className="mb-4 p-2 bg-gray-100 text-xs">
                <p className="font-bold mb-1">依出貨倉庫選擇：</p>
                <p>A 南投縣埤里鎮仁愛路 251 號</p>
                <p>B 新北市中和區連城路 523 巷 7 弄 4 號</p>
              </div>

              {/* 產品資訊 */}
              <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                <div>
                  <p className="font-bold">產品編號</p>
                  <p>{previewData.product_code}</p>
                </div>
                <div>
                  <p className="font-bold">出貨批號 (BOM)</p>
                  <p>{previewData.batch_number}</p>
                </div>
              </div>

              {/* 產品名稱 */}
              <div className="mb-4 p-2 bg-gray-100 text-xs">
                <p className="text-xs mb-1">品名若有克數，就是「如品名」</p>
                <p className="text-xs mb-2">品名若沒有克數，就是「需秤重」</p>
                <p className="font-bold text-sm">{previewData.product_name}</p>
              </div>

              {/* 保存期限 */}
              {previewData.best_before_date && (
                <div className="mb-4 p-2 bg-yellow-100 border-2 border-red-600 text-xs">
                  <p className="text-xs mb-1">有一些產品必須標示賞味期限</p>
                  <p className="text-xs mb-2">例如雞蛋和馬告</p>
                  <p className="font-bold text-red-600">{previewData.best_before_date}</p>
                </div>
              )}

              {/* 有機標章 */}
              {previewData.has_organic_certification && (
                <div className="mb-4 p-2 bg-green-100 border-2 border-green-600 text-xs">
                  <p className="font-bold text-green-600">✓ 有機認證</p>
                </div>
              )}

              {/* 列印日期 */}
              <p className="text-xs text-gray-500 mt-4">列印日期: {previewData.print_date}</p>
            </div>

            <button
              onClick={() => setShowPreview(false)}
              className="mt-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              返回
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">選擇輸出格式</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="png"
                    checked={format === 'png'}
                    onChange={(e) => setFormat(e.target.value as 'png')}
                    className="mr-2"
                  />
                  <span>PNG 圖片 (推薦用於預覽與列印)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="pdf"
                    checked={format === 'pdf'}
                    onChange={(e) => setFormat(e.target.value as 'pdf')}
                    className="mr-2"
                  />
                  <span>PDF 文件</span>
                </label>
              </div>
            </div>

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>提示：</strong> 標籤將根據分裝紀錄中的資訊自動生成，包括供應商、產品、批號等資訊。
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handlePreview}
                disabled={isGenerating}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isGenerating ? '處理中...' : '預覽標籤'}
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                {isGenerating ? '生成中...' : '生成並下載'}
              </button>
              <button
                onClick={onClose}
                disabled={isGenerating}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-400"
              >
                取消
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * 批量生成標籤對話框
 */
interface BatchLabelGenerationModalProps {
  recordIds: string[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const BatchLabelGenerationModal: React.FC<BatchLabelGenerationModalProps> = ({
  recordIds,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [format, setFormat] = useState<'png' | 'pdf'>('png');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerateBatch = async () => {
    try {
      setIsGenerating(true);
      const results = await generateLabelsInBatch(recordIds, format);
      
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;
      
      alert(`批量生成完成！成功: ${successful}, 失敗: ${failed}`);
      onSuccess?.();
      onClose();
    } catch (error) {
      alert('批量生成失敗：' + String(error));
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">批量生成標籤</h2>

        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-4">
            將為以下 {recordIds.length} 筆分裝紀錄生成標籤
          </p>

          <label className="block text-sm font-medium mb-2">選擇輸出格式</label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="png"
                checked={format === 'png'}
                onChange={(e) => setFormat(e.target.value as 'png')}
                className="mr-2"
              />
              <span>PNG 圖片</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="pdf"
                checked={format === 'pdf'}
                onChange={(e) => setFormat(e.target.value as 'pdf')}
                className="mr-2"
              />
              <span>PDF 文件</span>
            </label>
          </div>
        </div>

        {isGenerating && (
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">處理中... {progress}%</p>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={handleGenerateBatch}
            disabled={isGenerating}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
          >
            {isGenerating ? '生成中...' : '開始生成'}
          </button>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-400"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * 標籤生成按鈕組件 (用於分裝紀錄列表)
 */
interface LabelGenerationButtonProps {
  recordId: string;
  recordNumber: string;
  onSuccess?: () => void;
}

export const LabelGenerationButton: React.FC<LabelGenerationButtonProps> = ({
  recordId,
  recordNumber,
  onSuccess,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
        title={`為分裝紀錄 ${recordNumber} 生成標籤`}
      >
        生成標籤
      </button>

      <LabelGenerationModal
        recordId={recordId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={onSuccess}
      />
    </>
  );
};

export default LabelGenerationButton;
