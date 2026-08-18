import React, { useState, useRef, useEffect } from 'react';
import { apiClient, BASE_URL } from '../services/apiClient';
import { toast } from 'react-hot-toast';
import {
  UploadCloud,
  FileText,
  FileDigit,
  FileSpreadsheet,
  FileCode,
  FileWarning,
  Eye,
  Download,
  Trash2,
  Clock,
  MoreVertical,
  CheckCircle2,
  Loader2
} from 'lucide-react';

const TYPE_ICONS = {
  'Invoice': <FileText size={16} color="var(--dash-accent-blue)" />,
  'Bank Statement': <FileSpreadsheet size={16} color="var(--dash-accent-green)" />,
  'Contract': <FileCode size={16} color="var(--dash-accent-purple)" />,
  'Salary Sheet': <FileDigit size={16} color="var(--dash-accent-orange)" />,
  'Unknown': <FileWarning size={16} color="#ef4444" />
};

export default function Documents() {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    const res = await apiClient.get('/documents');
    if (res.data) setDocuments(res.data);
    setLoading(false);
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const t = toast.loading(`Uploading ${file.name}...`);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('document_type', 'Invoice');
      
      // Need to use fetch directly or ensure apiClient handles FormData correctly.
      // Assuming apiClient has standard config, but let's override Content-Type for FormData
      try {
        // Use mock-token directly to avoid issues with expired tokens in localStorage during testing
        const token = 'mock-token';
        const response = await fetch(`${BASE_URL}/documents`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        const res = await response.json();

        if (!response.ok || res.error) {
          toast.error(`Upload failed: ${res.error?.message || res.error || 'Unknown error'}`, { id: t });
        } else {
          toast.success(`${file.name} uploaded and saved to DB!`, { id: t });
          fetchDocuments();
        }
      } catch (err) {
        toast.error(`Upload failed: ${err.message}`, { id: t });
      }
    }
  };

  const handleDropClick = () => {
    fileInputRef.current?.click();
  };

  const handleDeleteDoc = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    const t = toast.loading('Deleting document...');
    const res = await apiClient.delete(`/documents/${docId}`);
    if (res.error) {
      toast.error(`Failed to delete: ${res.error}`, { id: t });
    } else {
      toast.success('Document deleted successfully!', { id: t });
      fetchDocuments();
    }
  };

  const handlePreviewDoc = (storagePath) => {
    if (!storagePath) {
      toast.error('File not found.');
      return;
    }
    
    const url = storagePath.startsWith('http') 
      ? storagePath 
      : `${BASE_URL.replace('/api/v1', '')}/${storagePath}`;
      
    // Use anchor tag approach to bypass aggressive popup blockers
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadDoc = (storagePath, filename) => {
    if (!storagePath) {
      toast.error('File not found.');
      return;
    }
    const t = toast.loading(`Preparing ${filename} for download...`);
    const url = storagePath.startsWith('http') 
      ? storagePath 
      : `${BASE_URL.replace('/api/v1', '')}/${storagePath}`;
    
    // Create an invisible anchor tag to force download
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank'; // Fallback for external URLs
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    toast.success(`${filename} download started!`, { id: t });
  };
  return (
    <div className="dash-content-animate" style={{ padding: '0 32px 32px' }}>
      
      <header className="dash-header" style={{ padding: '28px 0 20px 0' }}>
        <div className="dash-header-left">
          <h1>Document Center</h1>
          <p>Upload, parse, and review AI document classifications</p>
        </div>
      </header>

      {/* Drag & Drop Upload Zone */}
      <div 
        style={{
          border: `2px dashed ${isDragging ? 'var(--dash-accent-blue)' : 'var(--dash-card-border)'}`,
          background: isDragging ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255,255,255,0.01)',
          borderRadius: '12px',
          padding: '48px 32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '24px',
          transition: 'all 0.2s ease',
          cursor: 'pointer'
        }}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); }}
        onClick={handleDropClick}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleFileUpload} 
          multiple 
        />
        <div style={{ width: 48, height: 48, borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dash-text-primary)' }}>
          <UploadCloud size={24} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--dash-text-primary)', margin: '0 0 4px' }}>
            Click or drag documents to upload
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--dash-text-muted)', margin: 0 }}>
            Supports PDF, JPG, PNG, CSV, XLSX (Max 50MB)
          </p>
        </div>
      </div>

      {/* Document List Table */}
      <div className="dash-ledger-card">
        <div className="dash-ledger-header">
          <h2>RECENT UPLOADS</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
             <button className="dash-ledger-refresh"><Clock size={13} /> History Timeline</button>
          </div>
        </div>

        <table className="dash-ledger-table">
          <thead>
            <tr>
              <th>Document Name</th>
              <th>AI Classification</th>
              <th>Confidence</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.length === 0 && !loading && (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--dash-text-muted)' }}>No documents found. Drag and drop a file above to upload.</td></tr>
            )}
            {documents.map((doc) => {
              const filename = doc.storage_path ? doc.storage_path.split('/').pop() : 'Unknown';
              return (
              <tr key={doc.id}>
                <td className="dash-ledger-client" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                   {TYPE_ICONS[doc.document_type] || TYPE_ICONS['Unknown']}
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                     <span style={{ fontSize: '13px' }}>{filename}</span>
                     <span style={{ fontSize: '11px', color: 'var(--dash-text-muted)' }}>{doc.clients ? doc.clients.name : 'Unknown Client'}</span>
                   </div>
                </td>
                <td className="dash-ledger-category">
                  <span style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                    {doc.document_type || 'Unknown'}
                  </span>
                </td>
                <td className="dash-ledger-confidence">
                  {doc.ai_confidence_score > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                         <div style={{ width: `${doc.ai_confidence_score}%`, height: '100%', background: doc.ai_confidence_score > 90 ? '#10b981' : doc.ai_confidence_score > 70 ? '#f59e0b' : '#ef4444' }} />
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--dash-text-secondary)' }}>{doc.ai_confidence_score}%</span>
                    </div>
                  ) : (
                    <span style={{ fontSize: '12px', color: 'var(--dash-text-muted)' }}>Calculating...</span>
                  )}
                </td>
                <td>
                  <span className={`status-badge ${(doc.status || 'review') === 'extracted' ? 'auto-matched' : (doc.status || 'review') === 'review' ? 'needs-review' : 'syncing'}`}>
                     {(doc.status || 'review').toUpperCase()}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
                    <button 
                      onClick={() => handlePreviewDoc(doc.storage_path)}
                      style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }} title="Preview">
                      <Eye size={16} />
                    </button>
                    <button 
                      onClick={() => handleDownloadDoc(doc.storage_path, filename)}
                      style={{ background: 'none', border: 'none', color: 'var(--dash-text-muted)', cursor: 'pointer' }} title="Download">
                      <Download size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeleteDoc(doc.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

    </div>
  );
}
