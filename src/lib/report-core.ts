// Báo cáo bảng DÙNG CHUNG (Excel .xlsx + PDF) — cột động, tiếng Việt có dấu, căn lề chuẩn.
// Tách riêng để mọi màn (Lịch sử, …) tái dùng mà KHÔNG đụng report SPC chuyên biệt.
// Lib nặng (exceljs/jspdf) nạp ĐỘNG khi xuất → không phình bundle.
import { fmt, fmtDec } from './format';

/** 1 cột báo cáo. `numFmt` có → ô Excel là SỐ (canh phải). `excel`/`pdf` ép định dạng riêng. */
export interface ReportColumn {
  header: string;
  key: string;
  align?: 'left' | 'right' | 'center';
  width?: number;
  numFmt?: string;
  /** Chuyển giá trị → ô Excel (mặc định lấy thẳng). Dùng cho cột Thời gian (chuỗi). */
  excel?: (v: any) => any;
  /** Chuyển giá trị → chuỗi PDF/CSV (mặc định String). */
  pdf?: (v: any) => string;
}

export interface ReportOptions {
  title: string;
  filename: string; // KHÔNG kèm đuôi
  sheetName?: string;
  info: [string, string | number][];
  columns: ReportColumn[];
  rows: Record<string, any>[];
}

const ACCENT = 'FF1C3A63';
const VN_FONT = 'DejaVuSans';

/** Tên công ty cho letterhead báo cáo (VN + EN). TODO: xác nhận tên pháp lý VN chính thức của BCT. */
export const COMPANY_VN = 'CÔNG TY TNHH BCT ENTERPRISE';
export const COMPANY_EN = 'BCT ENTERPRISE CO., LTD.';

/** Thời gian ngắn vi-VN (dùng cho cột Thời gian). */
export function fmtT(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/** Cột số hạt (nhóm nghìn dấu cách ở PDF; ô Excel là số, định dạng #,##0). */
export function countCol(
  key: string,
  header: string,
  width = 14,
): ReportColumn {
  return {
    key,
    header,
    numFmt: '#,##0',
    width,
    align: 'right',
    pdf: (v) => fmt(v),
  };
}
/** Cột số thập phân (dấu chấm ở PDF; ô Excel là số, #,##0.#). */
export function decCol(key: string, header: string, width = 13): ReportColumn {
  return {
    key,
    header,
    numFmt: '#,##0.#',
    width,
    align: 'right',
    pdf: (v) => fmtDec(v),
  };
}
/** Cột Thời gian (ISO → chuỗi vi-VN cho cả Excel lẫn PDF). */
export function timeCol(width = 20): ReportColumn {
  return {
    key: 'time',
    header: 'Thời gian',
    align: 'left',
    width,
    excel: (v) => fmtT(v),
    pdf: (v) => fmtT(v),
  };
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

function bufToB64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CH));
  }
  return btoa(bin);
}

let _fontCache: { reg: string; bold: string } | null = null;
async function loadVietFont(): Promise<{ reg: string; bold: string }> {
  if (_fontCache) return _fontCache;
  const [a, b] = await Promise.all([
    fetch('/fonts/DejaVuSans.ttf').then((r) => r.arrayBuffer()),
    fetch('/fonts/DejaVuSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  _fontCache = { reg: bufToB64(a), bold: bufToB64(b) };
  return _fontCache;
}
async function registerVietFont(doc: any): Promise<void> {
  const f = await loadVietFont();
  doc.addFileToVFS('DejaVuSans.ttf', f.reg);
  doc.addFont('DejaVuSans.ttf', VN_FONT, 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', f.bold);
  doc.addFont('DejaVuSans-Bold.ttf', VN_FONT, 'bold');
  doc.setFont(VN_FONT, 'normal');
}

// Logo công ty chèn góc trên-phải báo cáo PDF/Excel. Nạp 1 lần rồi cache.
// Thiếu file → trả null → báo cáo vẫn xuất bình thường (không chèn logo).
// TODO(BCT): jsPDF cần ẢNH RASTER (PNG/JPEG), KHÔNG nhúng SVG. Thả logo BCT vào path dưới
// (bct-logo.png) là tự hiện; hiện chưa có → trả null (không kèm logo INSTI cũ).
const REPORT_LOGO = '/img/logo/bct-logo.png';
let _logoCache: { dataUrl: string; w: number; h: number } | null | undefined;
export async function loadReportLogo() {
  if (_logoCache !== undefined) return _logoCache;
  try {
    const blob = await fetch(REPORT_LOGO).then((r) => {
      if (!r.ok) throw new Error('no logo');
      return r.blob();
    });
    const dataUrl = await new Promise<string>((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result as string);
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
    const dim = await new Promise<{ w: number; h: number }>((res, rej) => {
      const im = new Image();
      im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight });
      im.onerror = rej;
      im.src = dataUrl;
    });
    _logoCache = { dataUrl, w: dim.w, h: dim.h };
  } catch {
    _logoCache = null;
  }
  return _logoCache;
}

// ===================== Excel (.xlsx) =====================
export async function exportTableXlsx(o: ReportOptions): Promise<void> {
  const mod = await import('exceljs');
  const ExcelJS: any = (mod as any).default ?? mod;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Smart Cleanroom';
  const ncol = o.columns.length;
  // Bố cục hàng: 1 letterhead (tên cty 2 dòng + logo) · 2 tiêu đề · 3.. info · trống · header.
  const headerRow = o.info.length + 4;
  const ws = wb.addWorksheet(o.sheetName ?? 'Bao cao', {
    views: [{ state: 'frozen', ySplit: headerRow }],
  });
  ws.columns = o.columns.map((c) => ({ width: c.width ?? 16 }));
  const thin = () => ({
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  });

  // Letterhead: 1 HÀNG cao — tên công ty 2 dòng (VN đậm + EN nhỏ) trong CÙNG 1 ô bên trái,
  // logo nằm trọn trong hàng này bên phải → KHÔNG thò xuống hàng tiêu đề.
  ws.mergeCells(1, 1, 1, ncol);
  const head0 = ws.getCell(1, 1);
  head0.value = {
    richText: [
      {
        font: { bold: true, size: 12, color: { argb: ACCENT } },
        text: COMPANY_VN + '\n',
      },
      {
        font: { italic: true, size: 9, color: { argb: 'FF64748B' } },
        text: COMPANY_EN,
      },
    ],
  };
  head0.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
  ws.getRow(1).height = 60;

  // Tiêu đề báo cáo (gộp cả hàng, nền xanh).
  ws.mergeCells(2, 1, 2, ncol);
  const title = ws.getCell(2, 1);
  title.value = o.title;
  title.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  title.alignment = { horizontal: 'center', vertical: 'middle' };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ACCENT } };
  ws.getRow(2).height = 26;

  // Khối thông tin — giá trị CANH TRÁI để số (vd "118") không nhảy sang phải đè logo.
  o.info.forEach(([k, v], i) => {
    const r = i + 3;
    const a = ws.getCell(r, 1);
    a.value = k;
    a.font = { bold: true, color: { argb: 'FF334155' } };
    ws.mergeCells(r, 2, r, ncol);
    const val = ws.getCell(r, 2);
    val.value = v;
    val.alignment = { horizontal: 'left', vertical: 'middle' };
  });

  // Header bảng.
  const hr = ws.getRow(headerRow);
  o.columns.forEach((c, i) => {
    const cell = hr.getCell(i + 1);
    cell.value = c.header;
    cell.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: ACCENT },
    };
    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };
    cell.border = thin();
  });
  hr.height = 30;

  // Dữ liệu — số canh phải + định dạng; viền + sọc xen kẽ.
  o.rows.forEach((row, idx) => {
    const r = ws.addRow(
      o.columns.map((c) =>
        c.excel ? c.excel(row[c.key]) : (row[c.key] ?? null),
      ),
    );
    o.columns.forEach((c, i) => {
      const cell = r.getCell(i + 1);
      if (c.numFmt) {
        cell.numFmt = c.numFmt;
        cell.alignment = { horizontal: 'right' };
      } else {
        cell.alignment = { horizontal: c.align ?? 'left' };
      }
      cell.border = thin();
      if (idx % 2 === 1) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF1F5F9' },
        };
      }
    });
  });

  ws.autoFilter = {
    from: { row: headerRow, column: 1 },
    to: { row: headerRow, column: ncol },
  };

  // Logo nền xanh — nằm TRỌN trong hàng letterhead (hàng 1 cao 60pt ≈ 80px), cao 60px,
  // canh sát trên nên còn ~18px hở trước hàng tiêu đề → KHÔNG đè xuống.
  const logo = await loadReportLogo();
  if (logo) {
    const lh = 60;
    const lw = lh * (logo.w / logo.h);
    const imgId = wb.addImage({
      base64: logo.dataUrl.split(',')[1],
      extension: 'jpeg',
    });
    ws.addImage(imgId, {
      tl: { col: Math.max(0, ncol - 2), row: 0.03 },
      ext: { width: lw, height: lh },
      editAs: 'oneCell',
    });
  }

  const buf = await wb.xlsx.writeBuffer();
  downloadBlob(
    `${o.filename}.xlsx`,
    new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
}

// ===================== PDF (font Việt, cột thẳng hàng, lề đều) =====================
export async function exportTablePdf(
  o: ReportOptions,
  chartImg?: string | null,
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  await registerVietFont(doc);
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 40;

  // Letterhead: tên công ty (VN đậm + EN nhỏ) góc trên-trái.
  doc.setFont(VN_FONT, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(28, 58, 99);
  doc.text(COMPANY_VN, M, 30);
  doc.setFont(VN_FONT, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(COMPANY_EN, M, 41);

  // Tiêu đề báo cáo.
  doc.setFont(VN_FONT, 'bold');
  doc.setFontSize(15);
  doc.setTextColor(20);
  doc.text(o.title, M, 62);

  doc.setFont(VN_FONT, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80);
  let yy = 82;
  for (const [k, v] of o.info) {
    doc.text(`${k}: ${v}`, M, yy);
    yy += 14;
  }

  // Logo nền xanh — góc TRÊN-PHẢI (chỗ khách khoanh đỏ), giữ tỉ lệ ảnh.
  const logo = await loadReportLogo();
  if (logo) {
    const ratio = logo.w / logo.h;
    let lh = 52;
    let lw = lh * ratio;
    if (lw > 170) {
      lw = 170;
      lh = lw / ratio;
    }
    doc.addImage(logo.dataUrl, 'JPEG', W - M - lw, 18, lw, lh);
  }

  let y = yy + 6;
  if (chartImg) {
    const imgW = W - M * 2;
    const imgH = imgW * 0.3;
    doc.setFillColor(11, 31, 58);
    doc.rect(M, y, imgW, imgH, 'F');
    doc.addImage(chartImg, 'PNG', M, y, imgW, imgH);
    y += imgH + 16;
  }

  const aligns = o.columns.map((c) => c.align ?? (c.numFmt ? 'right' : 'left'));
  const head = o.columns.map((c) => c.header);
  const body = o.rows.map((row) =>
    o.columns.map((c) =>
      c.pdf ? c.pdf(row[c.key]) : String(row[c.key] ?? ''),
    ),
  );

  autoTable(doc, {
    startY: y,
    head: [head],
    body,
    styles: {
      font: VN_FONT,
      fontStyle: 'normal',
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak',
      lineColor: [203, 213, 225],
      lineWidth: 0.5,
    },
    headStyles: {
      font: VN_FONT,
      fontStyle: 'bold',
      fillColor: [28, 58, 99],
      textColor: 255,
      halign: 'center',
    },
    alternateRowStyles: { fillColor: [241, 245, 249] },
    margin: { top: M, left: M, right: M, bottom: M },
    rowPageBreak: 'avoid',
    showHead: 'everyPage',
    didParseCell: (data: any) => {
      data.cell.styles.halign = aligns[data.column.index] ?? 'left';
    },
    didDrawPage: () => {
      doc.setFont(VN_FONT, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(130);
      doc.text(`Trang ${doc.getNumberOfPages()}`, W - M, H - 18, {
        align: 'right',
      });
    },
  });

  doc.save(`${o.filename}.pdf`);
}

// ===================== CSV (BOM UTF-8) =====================
export function exportTableCsv(o: ReportOptions): void {
  const esc = (s: string) =>
    /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  const header = o.columns.map((c) => esc(c.header)).join(',');
  const body = o.rows.map((row) =>
    o.columns
      .map((c) => {
        const v = c.pdf ? c.pdf(row[c.key]) : (row[c.key] ?? '');
        return esc(String(v));
      })
      .join(','),
  );
  const text = [
    `# ${o.title}`,
    ...o.info.map(([k, v]) => `# ${k}: ${v}`),
    header,
    ...body,
  ].join('\n');
  downloadBlob(
    `${o.filename}.csv`,
    new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8;' }),
  );
}
