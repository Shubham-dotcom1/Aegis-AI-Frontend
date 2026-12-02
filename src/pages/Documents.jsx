import React, { useState, useRef, useEffect, useMemo } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../services/apiClient';
import { downloadRemoteFile, isImageUrl, isPdfUrl } from '../utils/fileActions';
import { computeFileSha256Hex } from '../utils/fileHash';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isDragging, setIsDragging] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      const res = await apiClient.get('/documents');
      if (res.data && Array.isArray(res.data)) {
        const mapped = res.data.map((d) => ({
          id: d.id,
          name: ((d.storage_path || '').split('/').pop()?.split('?')[0] || '').replace(/^[0-9a-f]{64}-/i, '') || d.document_type || 'Document',
          type: d.document_type || 'Invoice',
          size: d.status || 'Stored',
          date: d.created_at ? new Date(d.created_at).toLocaleDateString() : 'Recent',
          classification: d.ai_confidence_score ? `${d.document_type || 'Classified'} (${d.ai_confidence_score}%)` : (d.document_type || 'Processed'),
          status: d.status || 'Processed',
          storage_path: d.storage_path,
          statusClass: 'bg-[#7AE582] text-[#0B0B0B] border border-[#0B0B0B]/20',
          iconColor: 'text-[#0B0B0B]',
          iconBg: 'bg-[#FF99C8]',
        }));
        setDocuments(mapped);
      }
    } catch (err) {
      console.warn('Documents API degraded gracefully:', err);
    }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files || e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const t = toast.loading(`Checking fingerprint & scanning "${file.name}"...`);

    const clientHash = await computeFileSha256Hex(file);
    if (clientHash) {
      const checkRes = await apiClient.post('/documents/check-hash', { file_hash: clientHash });
      if (checkRes?.exists) {
        toast.success(
          `Already processed as ${checkRes.document_type || 'Document'} (${checkRes.status || 'cached'}) — reused cache.`,
          { id: t }
        );
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchDocs();
        return;
      }
    }

    const formData = new FormData();
    formData.append('file', file);

    const res = await apiClient.upload('/documents', formData);
    if (res?.error) {
      toast.error(res.error, { id: t });
      return;
    }

    const saved = res?.data;
    const newDoc = {
      id: saved?.id || `doc-${Date.now()}`,
      name: file.name,
      type: saved?.document_type || 'Invoice',
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      date: 'Just now',
      classification: saved?.ai_confidence_score
        ? `${saved.document_type} (${saved.ai_confidence_score}% ${res?.route_taken === 'CACHE' ? 'Cache' : 'OCR'})`
        : (saved?.document_type || 'Classified'),
      status: saved?.status || 'Processed',
      storage_path: saved?.storage_path,
      statusClass: 'bg-[#7AE582] text-[#0B0B0B] border border-[#0B0B0B]/20',
      iconColor: 'text-[#0B0B0B]',
      iconBg: 'bg-[#FF99C8]'
    };

    setDocuments((prev) => [newDoc, ...prev]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.success(
      res?.deduplicated
        ? `"${file.name}" matched existing file (deduplicated)!`
        : `"${file.name}" scanned and classified!`,
      { id: t }
    );
  };

  const handleDownloadDoc = async (doc) => {
    if (doc?.storage_path && doc.storage_path.startsWith('http')) {
      const t = toast.loading(`Downloading "${doc.name}"...`);
      await downloadRemoteFile(doc.storage_path, doc.name || 'document');
      toast.success(`Downloaded "${doc.name}"`, { id: t });
      return;
    }
    toast.error('No stored file URL found for this document.');
  };

  const confirmDeleteDoc = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const { id, name } = deleteTarget;
    const t = toast.loading(`Deleting "${name}"...`);

    const res = await apiClient.delete(`/documents/${id}`);
    setIsDeleting(false);

    if (res?.error) {
      toast.error(`Failed to delete "${name}": ${res.error}`, { id: t });
      return;
    }

    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (previewDoc?.id === id) setPreviewDoc(null);
    setDeleteTarget(null);
    toast.success(`"${name}" deleted.`, { id: t });
  };

  const filteredDocs = useMemo(() => {
    return documents.filter(d => {
      if (activeCategory !== 'All' && d.type !== activeCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return d.name.toLowerCase().includes(q) || (d.type && d.type.toLowerCase().includes(q));
      }
      return true;
    });
  }, [documents, search, activeCategory]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F6F5EC] min-h-screen text-[#111111] font-sans">
      {/* ─── Top Header Bar ─── */}
      <header className="h-16 px-6 bg-white border-b border-[#E2E0D0] flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#FF99C8] border border-[#0B0B0B] text-[#0B0B0B] flex items-center justify-center font-bold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#111111] tracking-tight">Documents &amp; AI Vault</h2>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            <input 
              type="text" 
              placeholder="Search documents..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs bg-[#F6F5EC] border border-[#E2E0D0] rounded-full py-1.5 pl-8 pr-3 text-[#111111] placeholder-[#7B7970] focus:outline-none focus:bg-white focus:border-[#0B0B0B] transition"
            />
            <svg className="w-3.5 h-3.5 text-[#6E6C64] absolute left-2.5 top-2.5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </div>

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <span>Upload Document</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />

          <button onClick={() => toast('No urgent document notifications')} className="w-9 h-9 rounded-full border border-[#E2E0D0] bg-white flex items-center justify-center text-[#54524B] hover:border-[#0B0B0B] transition cursor-pointer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>
        </div>
      </header>

      {/* ─── Main Content Area ─── */}
      <div className="p-6 space-y-5 max-w-[1400px] w-full mx-auto">
        {/* Upload Dropzone */}
        <div 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFileUpload(e); }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-[20px] p-6 text-center cursor-pointer transition-all ${
            isDragging 
              ? 'border-[#0B0B0B] bg-[#FF99C8]/25 scale-[1.005]' 
              : 'border-[#0B0B0B]/30 hover:border-[#0B0B0B] bg-white hover:bg-[#FAF9F3] shadow-xs'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FF99C8] border border-[#0B0B0B] text-[#0B0B0B] mx-auto flex items-center justify-center mb-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <h3 className="font-extrabold text-sm text-[#111111]">Drag &amp; Drop files or Browse</h3>
          <p className="text-xs text-[#6E6C64] mt-1">Supports PDF, DOCX, XLSX, PNG, and scanned invoices with AI auto-tagging.</p>
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Invoice', 'Bank Statement', 'Receipt', 'Tax Document', 'Payroll Report', 'Contract'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#FAD337] text-[#0B0B0B] border border-[#0B0B0B]'
                  : 'bg-white border border-[#E2E0D0] text-[#54524B] hover:border-[#0B0B0B] hover:text-[#0B0B0B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Documents Table Card */}
        <div className="bg-white border-[1.5px] border-[#0B0B0B] rounded-[20px] shadow-[0_8px_24px_-12px_rgba(11,11,11,0.1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E0D0] bg-[#FAF9F3] text-[11px] font-bold text-[#54524B] uppercase tracking-wider">
                  <th className="py-3 px-4">Document Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">AI Classification</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Uploaded</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE0] text-xs">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-[#6E6C64]">
                      No documents found in this category.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-[#FAF9F3] transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#FF99C8]/45 border border-[#0B0B0B]/30 text-[#0B0B0B] flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-bold text-[#111111] text-xs truncate max-w-xs">{doc.name}</h4>
                            <span className="text-[10px] text-[#6E6C64] font-medium">{doc.type}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#54524B]">
                        {doc.type}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582]/40 text-[#0B0B0B]">
                          {doc.classification}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#54524B] font-medium">
                        {doc.size}
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6C64]">
                        {doc.date}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => {
                              setPreviewDoc(doc);
                            }}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#EFECE0] transition cursor-pointer"
                            title="Preview"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                              <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>

                          <button 
                            type="button"
                            onClick={() => handleDownloadDoc(doc)}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-[#0B0B0B] hover:bg-[#7AE582]/40 transition cursor-pointer"
                            title="Download"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>

                          <button 
                            type="button"
                            onClick={() => setDeleteTarget(doc)}
                            className="p-1.5 rounded-lg text-[#54524B] hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[22px] max-w-2xl w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFECE0]">
              <h3 className="font-extrabold text-sm text-[#111111] truncate max-w-md">{previewDoc.name}</h3>
              <button onClick={() => setPreviewDoc(null)} className="text-[#54524B] hover:text-[#0B0B0B] cursor-pointer">✕</button>
            </div>

            <div className="my-5 space-y-4">
              {previewDoc.storage_path?.startsWith('http') && isImageUrl(previewDoc.storage_path) ? (
                <div className="bg-[#FAF9F3] border border-[#E2E0D0] rounded-2xl p-3 flex items-center justify-center max-h-[380px] overflow-auto">
                  <img src={previewDoc.storage_path} alt={previewDoc.name} className="max-h-[350px] w-auto rounded-xl object-contain" />
                </div>
              ) : previewDoc.storage_path?.startsWith('http') && isPdfUrl(previewDoc.storage_path) ? (
                <div className="bg-[#FAF9F3] border border-[#E2E0D0] rounded-2xl overflow-hidden h-[380px]">
                  <iframe src={previewDoc.storage_path} title={previewDoc.name} className="w-full h-full border-0" />
                </div>
              ) : (
                <div className="p-8 bg-[#FAF9F3] border border-[#E2E0D0] rounded-2xl text-center space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-[#FF99C8] border border-[#0B0B0B] text-[#0B0B0B] mx-auto flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                  </div>
                  <p className="font-bold text-xs text-[#111111]">{previewDoc.name}</p>
                  <p className="text-[11px] text-[#6E6C64]">{previewDoc.size} • {previewDoc.classification}</p>
                </div>
              )}

              <div className="flex items-center justify-between text-xs px-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7AE582] text-[#0B0B0B]">
                  {previewDoc.classification} • VERIFIED BY AEGIS AI
                </span>
                {previewDoc.storage_path?.startsWith('http') && (
                  <a
                    href={previewDoc.storage_path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0B0B0B] hover:underline"
                  >
                    Open in New Tab ↗
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button type="button" onClick={() => setPreviewDoc(null)} className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#54524B] hover:border-[#0B0B0B] cursor-pointer">Close</button>
              <button
                type="button"
                onClick={() => handleDownloadDoc(previewDoc)}
                className="px-5 py-2 bg-[#0B0B0B] hover:bg-[#222220] text-white text-xs font-bold rounded-full cursor-pointer"
              >
                Download File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B0B0B]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[22px] max-w-sm w-full p-6 shadow-2xl border-[2px] border-[#0B0B0B] space-y-4">
            <h3 className="text-base font-extrabold text-[#111111]">Delete Document?</h3>
            <p className="text-xs text-[#54524B] leading-relaxed">
              This will permanently remove <strong className="text-[#111111]">{deleteTarget.name}</strong> from your workspace vault.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-[#E2E0D0] text-xs font-bold rounded-full text-[#54524B] hover:border-[#0B0B0B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteDoc}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-full cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
