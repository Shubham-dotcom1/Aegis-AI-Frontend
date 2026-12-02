/**
 * Helpers for genuine in-browser file downloads and pure-JS PDF generation.
 */

const sanitizeAscii = (value) =>
  String(value ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

/**
 * Triggers a browser file download for a Blob.
 */
export const triggerBlobDownload = (blob, filename) => {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

/**
 * Downloads a remote file (PDF, image, etc.) by fetching as a Blob first,
 * falling back to an anchor link if cross-origin restrictions prevent fetch.
 */
export const downloadRemoteFile = async (url, filename) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed (${response.status})`);
    const blob = await response.blob();
    triggerBlobDownload(blob, filename);
    return true;
  } catch {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }
};

/**
 * Generates a valid single-page PDF 1.4 document for an invoice record
 * when no uploaded PDF/image binary is attached.
 */
export const generateInvoicePdfBlob = (invoice) => {
  const num = sanitizeAscii(invoice.invoice_number || 'INV-001');
  const client = sanitizeAscii(invoice.client_name || 'Client');
  const email = sanitizeAscii(invoice.client_email || 'finance@aegis.ai');
  const status = sanitizeAscii(invoice.status || 'Pending');
  const issueDate = sanitizeAscii(invoice.date || 'Recent');
  const dueDate = sanitizeAscii(invoice.due_date || 'N/A');
  const method = sanitizeAscii(invoice.payment_method || 'Direct Ledger');
  const amount = `$${Number(invoice.amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
  const tax = `$${Number(invoice.gst_amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

  const streamLines = [
    'BT',
    '/F2 20 Tf 54 745 Td (AEGIS AI - FINANCIAL INVOICE) Tj',
    '/F1 10 Tf 0 -22 Td (Generated from Invoices & Financial Ledger) Tj',
    '0 -28 Td /F2 12 Tf (Invoice Number: ' + num + ') Tj',
    '0 -20 Td /F1 11 Tf (Status: ' + status + ') Tj',
    '0 -28 Td /F2 11 Tf (Billed Account / Vendor:) Tj',
    '0 -16 Td /F1 11 Tf (' + client + ') Tj',
    '0 -15 Td /F1 10 Tf (' + email + ') Tj',
    '0 -28 Td /F1 11 Tf (Issue Date: ' + issueDate + ') Tj',
    '0 -18 Td /F1 11 Tf (Due Date: ' + dueDate + ') Tj',
    '0 -18 Td /F1 11 Tf (Payment Method: ' + method + ') Tj',
    '0 -24 Td /F1 11 Tf (Tax / GST: ' + tax + ') Tj',
    '0 -22 Td /F2 14 Tf (Total Amount: ' + amount + ') Tj',
    'ET'
  ];
  const contentStream = streamLines.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
};

/**
 * Determines whether a URL points to a previewable image file.
 */
export const isImageUrl = (url = '') => /\.(png|jpe?g|webp|gif|bmp|svg)(\?.*)?$/i.test(url);

/**
 * Determines whether a URL points to a PDF file.
 */
export const isPdfUrl = (url = '') => /\.pdf(\?.*)?$/i.test(url);
