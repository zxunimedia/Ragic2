/**
 * 產品標籤生成工具函數
 * 
 * 功能：
 * 1. 根據分裝紀錄資訊生成標籤
 * 2. 支援PDF與圖片格式輸出
 * 3. 支援批量生成與列印
 */

import { supabase } from './supabaseClient';

export interface LabelGenerationData {
  record_id: string;
  supplier_name: string;
  supplier_address: string;
  product_code: string;
  product_name: string;
  product_weight?: string; // 克數
  processing_method?: string;
  warehouse_location: 'A' | 'B'; // A: 南投, B: 新北
  batch_number: string; // 出貨批號 (BOM)
  has_organic_certification: boolean;
  best_before_date?: string;
  print_date: string;
  label_count: number;
}

/**
 * 從分裝紀錄生成標籤資料
 */
export const generateLabelDataFromRecord = async (recordId: string): Promise<LabelGenerationData> => {
  try {
    // 1. 取得分裝紀錄資訊
    const { data: record, error: recordError } = await supabase
      .from('packaging_records')
      .select(`
        *,
        suppliers(name, address),
        products(code, name, processing_method)
      `)
      .eq('id', recordId)
      .single();

    if (recordError) throw recordError;
    if (!record) throw new Error('分裝紀錄不存在');

    // 2. 取得產品資訊
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', record.product_id)
      .single();

    if (productError) throw productError;

    // 3. 檢查原料是否有有機標章
    const { data: inputProducts, error: inputError } = await supabase
      .from('packaging_record_items')
      .select(`
        input_product_id,
        products(has_organic_certification)
      `)
      .eq('packaging_record_id', recordId);

    if (inputError) throw inputError;

    const hasOrganic = inputProducts?.some((item: any) => item.products?.has_organic_certification) || false;

    // 4. 組合標籤資料
    const labelData: LabelGenerationData = {
      record_id: recordId,
      supplier_name: record.suppliers?.name || '',
      supplier_address: record.suppliers?.address || '',
      product_code: product?.code || '',
      product_name: product?.name || '',
      product_weight: extractWeight(product?.name || ''),
      processing_method: record.processing_method,
      warehouse_location: 'A', // TODO: 根據實際邏輯決定
      batch_number: record.record_number,
      has_organic_certification: hasOrganic,
      best_before_date: calculateBestBeforeDate(product?.shelf_life),
      print_date: new Date().toISOString().split('T')[0],
      label_count: Math.ceil(record.quantity),
    };

    return labelData;
  } catch (error) {
    console.error('Error generating label data:', error);
    throw error;
  }
};

/**
 * 從產品名稱中提取克數
 */
const extractWeight = (productName: string): string | undefined => {
  const match = productName.match(/(\d+)\s*(?:克|g|克數)/i);
  return match ? `${match[1]}克` : undefined;
};

/**
 * 計算保存期限
 */
const calculateBestBeforeDate = (shelfLifeDays?: number): string | undefined => {
  if (!shelfLifeDays) return undefined;
  
  const date = new Date();
  date.setDate(date.getDate() + shelfLifeDays);
  
  return date.toISOString().split('T')[0];
};

/**
 * 生成SVG格式的標籤
 */
export const generateLabelSVG = (data: LabelGenerationData): string => {
  const svgWidth = 400;
  const svgHeight = 600;
  const padding = 20;

  return `
    <svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
      <!-- 背景 -->
      <rect width="${svgWidth}" height="${svgHeight}" fill="white" stroke="black" stroke-width="2"/>
      
      <!-- 供應商資訊區 -->
      <text x="${padding}" y="40" font-size="14" font-weight="bold" fill="red">供應商名稱</text>
      <text x="${padding}" y="65" font-size="12" fill="black">${data.supplier_name}</text>
      
      <text x="${svgWidth / 2}" y="40" font-size="14" font-weight="bold" fill="red">供應商地址</text>
      <text x="${svgWidth / 2}" y="65" font-size="10" fill="black">${data.supplier_address}</text>
      
      <!-- 紅色分隔線 -->
      <line x1="${padding}" y1="80" x2="${svgWidth - padding}" y2="80" stroke="red" stroke-width="3"/>
      
      <!-- 倉庫選擇區 -->
      <text x="${padding}" y="110" font-size="12" font-weight="bold" fill="black">依出貨倉庫選擇：</text>
      <rect x="${padding}" y="115" width="150" height="60" fill="#e0e0e0" stroke="black" stroke-width="1"/>
      <text x="${padding + 10}" y="135" font-size="11" fill="black">A 南投縣埤里鎮仁愛路 251 號</text>
      <text x="${padding + 10}" y="155" font-size="11" fill="black">B 新北市中和區連城路 523 巷 7 弄 4 號</text>
      
      <!-- 產品資訊區 -->
      <text x="${padding}" y="200" font-size="14" font-weight="bold" fill="black">產品編號</text>
      <text x="${padding}" y="225" font-size="12" fill="black">${data.product_code}</text>
      
      <text x="${svgWidth / 2}" y="200" font-size="14" font-weight="bold" fill="black">出貨批號 (BOM)</text>
      <text x="${svgWidth / 2}" y="225" font-size="12" fill="black">${data.batch_number}</text>
      
      <!-- 產品名稱與克數 -->
      <rect x="${padding}" y="240" width="${svgWidth - 2 * padding}" height="80" fill="#f5f5f5" stroke="black" stroke-width="1"/>
      <text x="${padding + 10}" y="265" font-size="12" fill="black">品名若有克數，就是「如品名」</text>
      <text x="${padding + 10}" y="285" font-size="12" fill="black">品名若沒有克數，就是「需秤重」</text>
      <text x="${padding + 10}" y="310" font-size="14" font-weight="bold" fill="black">${data.product_name}</text>
      
      <!-- 保存期限 -->
      ${data.best_before_date ? `
        <rect x="${padding}" y="330" width="${svgWidth - 2 * padding}" height="60" fill="#fff3cd" stroke="red" stroke-width="2"/>
        <text x="${padding + 10}" y="355" font-size="12" fill="black">有一些產品必須標示賞味期限</text>
        <text x="${padding + 10}" y="375" font-size="12" fill="black">例如雞蛋和馬告</text>
        <text x="${padding + 10}" y="395" font-size="14" font-weight="bold" fill="red">${data.best_before_date}</text>
      ` : ''}
      
      <!-- 有機標章 -->
      ${data.has_organic_certification ? `
        <rect x="${padding}" y="410" width="${svgWidth - 2 * padding}" height="40" fill="#e8f5e9" stroke="green" stroke-width="2"/>
        <text x="${padding + 10}" y="435" font-size="12" fill="green" font-weight="bold">✓ 有機認證</text>
      ` : ''}
      
      <!-- 列印日期 -->
      <text x="${padding}" y="${svgHeight - 30}" font-size="10" fill="gray">列印日期: ${data.print_date}</text>
    </svg>
  `;
};

/**
 * 使用 HTML Canvas 生成標籤圖片
 */
export const generateLabelImage = async (data: LabelGenerationData): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    try {
      // 建立 Canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) throw new Error('無法取得 Canvas 上下文');
      
      // 設定尺寸（A4紙張的標籤大小）
      canvas.width = 400;
      canvas.height = 600;
      
      // 背景
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, canvas.width, canvas.height);
      
      const padding = 20;
      let y = 40;
      
      // 供應商名稱
      ctx.fillStyle = 'red';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('供應商名稱', padding, y);
      
      ctx.fillStyle = 'black';
      ctx.font = '12px Arial';
      y += 25;
      ctx.fillText(data.supplier_name, padding, y);
      
      // 供應商地址
      ctx.fillStyle = 'red';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('供應商地址', canvas.width / 2, 40);
      
      ctx.fillStyle = 'black';
      ctx.font = '10px Arial';
      y = 65;
      wrapText(ctx, data.supplier_address, canvas.width / 2, y, canvas.width / 2 - padding, 15);
      
      // 紅色分隔線
      y = 80;
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(canvas.width - padding, y);
      ctx.stroke();
      
      // 倉庫選擇
      y = 110;
      ctx.fillStyle = 'black';
      ctx.font = 'bold 12px Arial';
      ctx.fillText('依出貨倉庫選擇：', padding, y);
      
      ctx.fillStyle = '#e0e0e0';
      ctx.fillRect(padding, y + 5, 150, 60);
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 1;
      ctx.strokeRect(padding, y + 5, 150, 60);
      
      ctx.fillStyle = 'black';
      ctx.font = '11px Arial';
      ctx.fillText('A 南投縣埤里鎮仁愛路 251 號', padding + 10, y + 25);
      ctx.fillText('B 新北市中和區連城路 523 巷 7 弄 4 號', padding + 10, y + 45);
      
      // 產品資訊
      y = 200;
      ctx.fillStyle = 'black';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('產品編號', padding, y);
      
      ctx.font = '12px Arial';
      y += 25;
      ctx.fillText(data.product_code, padding, y);
      
      // 出貨批號
      y = 200;
      ctx.font = 'bold 14px Arial';
      ctx.fillText('出貨批號 (BOM)', canvas.width / 2, y);
      
      ctx.font = '12px Arial';
      y += 25;
      ctx.fillText(data.batch_number, canvas.width / 2, y);
      
      // 產品名稱區
      y = 240;
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(padding, y, canvas.width - 2 * padding, 80);
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 1;
      ctx.strokeRect(padding, y, canvas.width - 2 * padding, 80);
      
      ctx.fillStyle = 'black';
      ctx.font = '12px Arial';
      ctx.fillText('品名若有克數，就是「如品名」', padding + 10, y + 25);
      ctx.fillText('品名若沒有克數，就是「需秤重」', padding + 10, y + 45);
      
      ctx.font = 'bold 14px Arial';
      ctx.fillText(data.product_name, padding + 10, y + 70);
      
      // 保存期限
      if (data.best_before_date) {
        y = 330;
        ctx.fillStyle = '#fff3cd';
        ctx.fillRect(padding, y, canvas.width - 2 * padding, 60);
        ctx.strokeStyle = 'red';
        ctx.lineWidth = 2;
        ctx.strokeRect(padding, y, canvas.width - 2 * padding, 60);
        
        ctx.fillStyle = 'black';
        ctx.font = '12px Arial';
        ctx.fillText('有一些產品必須標示賞味期限', padding + 10, y + 25);
        ctx.fillText('例如雞蛋和馬告', padding + 10, y + 45);
        
        ctx.fillStyle = 'red';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(data.best_before_date, padding + 10, y + 65);
      }
      
      // 有機標章
      if (data.has_organic_certification) {
        y = 410;
        ctx.fillStyle = '#e8f5e9';
        ctx.fillRect(padding, y, canvas.width - 2 * padding, 40);
        ctx.strokeStyle = 'green';
        ctx.lineWidth = 2;
        ctx.strokeRect(padding, y, canvas.width - 2 * padding, 40);
        
        ctx.fillStyle = 'green';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('✓ 有機認證', padding + 10, y + 25);
      }
      
      // 列印日期
      ctx.fillStyle = 'gray';
      ctx.font = '10px Arial';
      ctx.fillText(`列印日期: ${data.print_date}`, padding, canvas.height - 30);
      
      // 轉換為 Blob
      canvas.toBlob(blob => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('無法生成圖片'));
        }
      }, 'image/png');
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * 輔助函數：在 Canvas 上繪製換行文字
 */
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) => {
  const words = text.split(' ');
  let line = '';
  
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  
  ctx.fillText(line, x, y);
};

/**
 * 生成PDF格式的標籤
 */
export const generateLabelPDF = async (data: LabelGenerationData, labelCount: number): Promise<Blob> => {
  // 使用 jsPDF 或其他 PDF 生成庫
  // 這裡是一個簡化的實現
  
  const pdfContent = `
    %PDF-1.4
    1 0 obj
    << /Type /Catalog /Pages 2 0 R >>
    endobj
    2 0 obj
    << /Type /Pages /Kids [3 0 R] /Count 1 >>
    endobj
    3 0 obj
    << /Type /Page /Parent 2 0 R /MediaBox [0 0 400 600] /Contents 4 0 R >>
    endobj
    4 0 obj
    << /Length 500 >>
    stream
    BT
    /F1 14 Tf
    20 560 Td
    (供應商名稱) Tj
    0 -20 Td
    /F1 12 Tf
    (${data.supplier_name}) Tj
    ET
    endstream
    endobj
    xref
    0 5
    0000000000 65535 f 
    0000000009 00000 n 
    0000000058 00000 n 
    0000000115 00000 n 
    0000000203 00000 n 
    trailer
    << /Size 5 /Root 1 0 R >>
    startxref
    753
    %%EOF
  `;
  
  return new Blob([pdfContent], { type: 'application/pdf' });
};

/**
 * 一鍵生成並下載標籤
 */
export const generateAndDownloadLabels = async (recordId: string, format: 'png' | 'pdf' = 'png') => {
  try {
    // 1. 生成標籤資料
    const labelData = await generateLabelDataFromRecord(recordId);
    
    // 2. 根據格式生成標籤
    let blob: Blob;
    let filename: string;
    
    if (format === 'png') {
      blob = await generateLabelImage(labelData);
      filename = `label_${recordId}_${new Date().getTime()}.png`;
    } else {
      blob = await generateLabelPDF(labelData, labelData.label_count);
      filename = `label_${recordId}_${new Date().getTime()}.pdf`;
    }
    
    // 3. 建立下載連結
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // 4. 記錄標籤生成
    await recordLabelGeneration(recordId, format, filename);
    
    return { success: true, filename };
  } catch (error) {
    console.error('Error generating labels:', error);
    throw error;
  }
};

/**
 * 記錄標籤生成事件
 */
const recordLabelGeneration = async (recordId: string, format: string, filename: string) => {
  try {
    const { error } = await supabase
      .from('label_generation_records')
      .insert({
        packaging_record_id: recordId,
        label_count: 1, // TODO: 根據實際情況調整
        label_format: format,
        file_path: filename,
        printed: false,
      });
    
    if (error) throw error;
  } catch (error) {
    console.error('Error recording label generation:', error);
    // 不拋出錯誤，因為標籤已經生成了
  }
};

/**
 * 批量生成標籤
 */
export const generateLabelsInBatch = async (recordIds: string[], format: 'png' | 'pdf' = 'png') => {
  const results = [];
  
  for (const recordId of recordIds) {
    try {
      const result = await generateAndDownloadLabels(recordId, format);
      results.push({ recordId, success: true, ...result });
    } catch (error) {
      results.push({ recordId, success: false, error: String(error) });
    }
  }
  
  return results;
};
