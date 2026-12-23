import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { DocumentRecord, DocumentType } from '../types';
import { getStateCode } from '../lib/utils';
import {
  isImageFile,
  isPdfFile,
  triggerBlobDownload,
} from '../lib/fileStore';

const DOC_TYPES: Array<'All' | DocumentType> = [
  'All',
  'Articles of Organization',
  'EIN Confirmation Letter (CP 575)',
  'Operating Agreement',
  'Certificate of Good Standing',
  'Bylaws',
  'Bank Statement',
];

export const DocumentsVaultPage: React.FC = () => {
  const { userDocuments, currentUser, uploadUserDocument, loadDocumentFile, pushToast } = useApp();
  const { activeCompany } = useActiveCompany();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | DocumentType>('All');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;

    if (!previewDoc) {
      setPreviewUrl(null);
      setPreviewMime('');
      setPreviewLoading(false);
      return;
    }

    const loadPreview = async () => {
      setPreviewLoading(true);
      setPreviewUrl(null);
      setPreviewMime('');

      try {
        const result = await loadDocumentFile(previewDoc);
        if (!active) return;

        if (result.blob) {
          createdObjectUrl = URL.createObjectURL(result.blob);
          setPreviewMime(result.mimeType);
          setPreviewUrl(createdObjectUrl);
        } else if (result.url) {
          setPreviewMime(result.mimeType);
          setPreviewUrl(result.url);
        }
      } finally {
        if (active) setPreviewLoading(false);
      }
    };

    loadPreview();

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [loadDocumentFile, previewDoc]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return userDocuments.filter((d) => {
      const matchCat = category === 'All' || d.type === category;
      const matchQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.companyName.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, search, userDocuments]);

  const handleDownload = async (doc: DocumentRecord) => {
    const result = await loadDocumentFile(doc);
    if (result.blob) {
      triggerBlobDownload(result.blob, doc.fileName);
      pushToast('Download started', doc.fileName);
      return;
    }

    if (result.url) {
      triggerBlobDownload(result.url, doc.fileName);
      pushToast('Download started', doc.fileName);
      return;
    }

    pushToast(
      'File unavailable',
      'No cloud file is attached to this record yet. Please re-upload the original document to preview and download it.',
      'info'
    );
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCompany || !currentUser || uploading) return;
    if (!selectedFile) {
      pushToast('Select a file', 'Choose a PDF, image, or CSV file to upload.', 'error');
      return;
    }
    setUploading(true);
    try {
      await uploadUserDocument({
        companyId: activeCompany.id,
        ownerId: currentUser.uid,
        companyName: `${activeCompany.companyName} ${activeCompany.suffix}`,
        title: uploadTitle.trim() || selectedFile.name,
        type: 'Bank Statement',
        file: selectedFile,
      });
      setUploadTitle('');
      setSelectedFile(null);
      setFileInputKey((k) => k + 1);
      setUploadOpen(false);
    } catch {
      // Error toast already shown by uploadUserDocument
    } finally {
      setUploading(false);
    }
  };

  const previewIsImage = previewDoc ? isImageFile(previewDoc.fileName, previewMime) : false;
  const previewIsPdf = previewDoc ? isPdfFile(previewDoc.fileName, previewMime) : false;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Toolbar */}
      <div className="surface-card-soft p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md w-full sm:w-auto">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Articles, EIN letter, Operating Agreement..."
            className="w-full h-9 sm:h-10 pl-10 pr-3.5 rounded-xl bg-[#F4F5F9] text-[13px] sm:text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-[#5B21B6]/20"
          />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
          {activeCompany && (
            <span className="text-[11.5px] sm:text-[12px] font-medium text-[#6C707E] bg-[#F4F5F9] px-2.5 sm:px-3 py-1.5 rounded-lg truncate max-w-[210px] sm:max-w-none">
              Vault: <strong className="text-[#121117]">{activeCompany.companyName} {activeCompany.suffix}</strong> ({getStateCode(activeCompany.state)})
            </span>
          )}
          <button
            onClick={() => setUploadOpen(true)}
            disabled={!activeCompany}
            className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#121117] text-white text-[12px] sm:text-[13px] font-semibold hover:bg-[#23212E] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Upload Bank Statement</span>
            <span className="sm:hidden">Upload</span>
          </button>
        </div>
      </div>

      {/* Category Filter Segmented Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {DOC_TYPES.map((t) => {
          const active = category === t;
          return (
            <button
              key={t}
              onClick={() => setCategory(t)}
              className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[12px] sm:text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#121117] text-white'
                  : 'bg-white shadow-[0_1px_3px_rgba(17,16,21,0.04)] text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Document Table */}
      <section className="surface-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <FileText className="w-9 h-9 sm:w-10 sm:h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[14px] sm:text-[15px] font-semibold text-[#121117]">
              {activeCompany
                ? userDocuments.length === 0
                  ? `No documents uploaded for ${activeCompany.companyName} ${activeCompany.suffix} yet`
                  : 'No documents match your filter'
                : 'No active company selected'}
            </p>
            <p className="text-[12.5px] sm:text-[13px] text-neutral-500 mt-1 max-w-md mx-auto">
              {activeCompany
                ? userDocuments.length === 0
                  ? `Articles, EIN confirmation letters (CP 575), and bank statements uploaded for this ${activeCompany.entityType} will appear exclusively here.`
                  : 'Try adjusting your search or selecting a different document category.'
                : 'Register a US LLC or C-Corp to unlock your encrypted Documents Vault.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px] sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[11.5px] sm:text-[12px]">
                  <th className="py-3 sm:py-3.5 px-3.5 sm:px-5 font-medium">Document</th>
                  <th className="py-3 sm:py-3.5 px-3 sm:px-4 font-medium hidden md:table-cell">Type</th>
                  <th className="py-3 sm:py-3.5 px-3 sm:px-4 font-medium hidden lg:table-cell">Company</th>
                  <th className="py-3 sm:py-3.5 px-3 sm:px-4 font-medium hidden sm:table-cell">Uploaded</th>
                  <th className="py-3 sm:py-3.5 px-3 sm:px-4 font-medium text-right hidden sm:table-cell">Size</th>
                  <th className="py-3 sm:py-3.5 px-3.5 sm:px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {filtered.map((d) => {
                  const isImg = isImageFile(d.fileName);
                  return (
                    <tr key={d.id} className="hover:bg-[#FAFAFC] transition-colors">
                      <td className="py-3 sm:py-3.5 px-3.5 sm:px-5 max-w-[180px] sm:max-w-none">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3EFFE] text-[#5B21B6] flex items-center justify-center shrink-0">
                            {isImg ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#121117] truncate">{d.title}</p>
                            <p className="text-[11px] sm:text-[11.5px] font-mono text-neutral-400 truncate">
                              {d.fileName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 sm:py-3.5 px-3 sm:px-4 text-neutral-600 whitespace-nowrap hidden md:table-cell">{d.type}</td>
                      <td className="py-3 sm:py-3.5 px-3 sm:px-4 text-neutral-600 whitespace-nowrap hidden lg:table-cell">{d.companyName}</td>
                      <td className="py-3 sm:py-3.5 px-3 sm:px-4 font-mono text-[12px] text-neutral-500 tabular-nums whitespace-nowrap hidden sm:table-cell">
                        {d.uploadedAt}
                      </td>
                      <td className="py-3 sm:py-3.5 px-3 sm:px-4 font-mono text-[12px] text-neutral-500 tabular-nums text-right whitespace-nowrap hidden sm:table-cell">
                        {d.fileSize}
                      </td>
                      <td className="py-3 sm:py-3.5 px-3.5 sm:px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setPreviewDoc(d)}
                            className="h-8 px-2 sm:px-2.5 rounded-lg bg-[#F2F2F6] hover:bg-[#E8E8EF] text-[11.5px] sm:text-[12px] font-medium text-[#121117] inline-flex items-center gap-1 cursor-pointer"
                            title="Preview file"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Preview</span>
                          </button>
                          <button
                            onClick={() => handleDownload(d)}
                            className="h-8 px-2 sm:px-2.5 rounded-lg bg-[#121117] text-white text-[11.5px] sm:text-[12px] font-medium hover:bg-[#23212E] inline-flex items-center gap-1 cursor-pointer"
                            title="Download original file"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Download</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col p-4 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-[#F0F0F5] shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-[11.5px] font-medium text-[#5B21B6]">{previewDoc.type}</p>
                <h3 className="text-[16px] sm:text-[18px] font-semibold text-[#121117] mt-0.5 truncate">
                  {previewDoc.title}
                </h3>
                <p className="text-[11.5px] font-mono text-neutral-400 truncate mt-0.5">
                  {previewDoc.fileName} · {previewDoc.fileSize}
                </p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 cursor-pointer shrink-0"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="my-4 flex-1 overflow-y-auto min-h-0">
              {previewLoading ? (
                <div className="rounded-xl bg-[#F7F7FA] p-10 flex flex-col items-center justify-center gap-2 text-neutral-500">
                  <div className="w-6 h-6 rounded-full border-2 border-[#5B21B6] border-t-transparent animate-spin" />
                  <p className="text-[12.5px]">Loading file preview...</p>
                </div>
              ) : previewUrl && previewIsImage ? (
                <div className="rounded-xl bg-[#F7F7FA] p-2 sm:p-3 flex items-center justify-center border border-[#ECECF2]">
                  <img
                    src={previewUrl}
                    alt={previewDoc.title}
                    className="max-h-[58vh] w-auto max-w-full rounded-lg object-contain bg-white"
                  />
                </div>
              ) : previewUrl && previewIsPdf ? (
                <iframe
                  src={previewUrl}
                  title={previewDoc.title}
                  className="w-full h-[58vh] rounded-xl border border-[#E7E8F0] bg-white"
                />
              ) : previewUrl ? (
                <div className="rounded-xl border border-[#ECECF2] bg-[#F7F7FA] p-5 sm:p-6 text-center space-y-2">
                  <FileText className="w-9 h-9 text-[#5B21B6] mx-auto" />
                  <p className="text-[13.5px] font-semibold text-[#121117]">
                    Original file ready to download
                  </p>
                  <p className="text-[12.5px] text-neutral-500">
                    Inline preview is unavailable for this format. Use Download below to save{' '}
                    <span className="font-mono text-[#121117]">{previewDoc.fileName}</span>.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#ECECF2] bg-[#F7F7FA] p-4 sm:p-6 space-y-3.5">
                  <div className="flex items-center justify-between text-[12px] text-neutral-500 gap-2">
                    <span className="truncate">Entity: {previewDoc.companyName}</span>
                    <span className="font-mono tabular-nums shrink-0">{previewDoc.uploadedAt}</span>
                  </div>
                  <div className="h-px bg-[#EAEAF0]" />
                  <div className="space-y-2 text-[13px] text-neutral-600 leading-relaxed">
                    <p className="font-semibold text-[#121117]">Official Document Record</p>
                    <p>
                      File <span className="font-mono text-xs">{previewDoc.fileName}</span> ({previewDoc.fileSize}) was recorded by{' '}
                      <span className="font-medium">{previewDoc.uploadedBy}</span>.
                    </p>
                    <p className="text-xs text-neutral-500">
                      No cloud file is attached to this record yet. Re-upload the original PDF or image file so it can be previewed and downloaded on any device.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F0F0F5] shrink-0">
              <button
                onClick={() => setPreviewDoc(null)}
                className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-[#F2F2F6] hover:bg-[#E8E8EF] text-[13px] font-medium text-[#121117] cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleDownload(previewDoc)}
                className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-[#121117] text-white text-[13px] font-semibold hover:bg-[#23212E] inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download original
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Bank Statement Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
          <form onSubmit={handleUploadSubmit} className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] sm:text-[17px] font-semibold text-[#121117]">Upload Bank Statement</h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Statement title
              </label>
              <input
                type="text"
                required
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g. Mercury Checking — Dec 2026"
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                PDF, Image, or CSV file
              </label>
              <input
                key={fileInputKey}
                type="file"
                required
                accept=".pdf,.csv,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-neutral-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-[#F3EFFE] file:text-[#5B21B6] file:font-semibold"
              />
              {selectedFile && (
                <p className="text-[11.5px] font-mono text-neutral-500 mt-1.5 truncate">
                  Selected: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="h-9 sm:h-10 px-4 rounded-xl bg-[#F2F2F6] hover:bg-[#E8E8EF] text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="h-9 sm:h-10 px-5 rounded-xl bg-[#5B21B6] text-white text-sm font-semibold hover:bg-[#4C1D95] disabled:opacity-60 cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Save to Vault'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
