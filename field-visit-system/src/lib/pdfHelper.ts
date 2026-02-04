import jsPDF from 'jspdf';

let fontLoaded = false;
let fontData: string | null = null;

export async function loadChineseFont(): Promise<void> {
  if (fontLoaded) return;
  
  try {
    const response = await fetch('/NotoSansTC-Regular.ttf');
    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    fontData = btoa(binary);
    fontLoaded = true;
  } catch (error) {
    console.error('Failed to load Chinese font:', error);
  }
}

export function createPDFWithChinese(): jsPDF {
  const doc = new jsPDF();
  
  if (fontData) {
    doc.addFileToVFS('NotoSansTC-Regular.ttf', fontData);
    doc.addFont('NotoSansTC-Regular.ttf', 'NotoSansTC', 'normal');
    doc.setFont('NotoSansTC');
  }
  
  return doc;
}

export function createLandscapePDFWithChinese(): jsPDF {
  const doc = new jsPDF('landscape');
  
  if (fontData) {
    doc.addFileToVFS('NotoSansTC-Regular.ttf', fontData);
    doc.addFont('NotoSansTC-Regular.ttf', 'NotoSansTC', 'normal');
    doc.setFont('NotoSansTC');
  }
  
  return doc;
}
