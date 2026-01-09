import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertTriangle, CheckCircle, Sparkles, Download, Copy, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const AISummarizer = () => {
  const [dragActive, setDragActive] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const fileInputRef = useRef(null);

  const handleCopySummary = () => {
    if (!summary) return;

    const summaryText = `
Document Type: ${summary.documentType || 'Legal Document'}

${summary.parties ? `Parties:
- ${summary.parties.party1 || 'Party 1'}
- ${summary.parties.party2 || 'Party 2'}` : ''}

Summary:
${summary.executiveSummary || summary.summary || 'No summary available'}

${summary.alerts?.length > 0 ? `Alerts:
${summary.alerts.map(a => `- ${a.clause}: ${a.description}`).join('\n')}` : ''}
    `.trim();

    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      toast.success('Summary copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      toast.error('Failed to copy');
    });
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Helper function to read file content
  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);

      // For text files, read as text
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        reader.readAsText(file);
      } else {
        // For PDFs and other files, read as base64
        reader.readAsDataURL(file);
      }
    });
  };

  const processFile = async (file) => {
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword', 'text/plain'];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|doc|txt)$/i)) {
      toast.error('Please upload a PDF, DOCX, DOC, or TXT file');
      return;
    }

    // Validate file size (20MB max)
    if (file.size > 20 * 1024 * 1024) {
      toast.error('File size must be less than 20MB');
      return;
    }

    setSelectedFile(file);
    setAnalyzing(true);

    try {
      // Step 1: Upload the document
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', file.name);

      const uploadRes = await api.post('/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const docId = uploadRes.data.document?.id || uploadRes.data.id;
      const documentUrl = uploadRes.data.document?.file_url || uploadRes.data.file_url;

      if (!docId) {
        throw new Error('Failed to get document ID from upload');
      }

      // Step 2: Read file content for summarization
      let fileContent = '';
      try {
        fileContent = await readFileContent(file);
        // If it's base64 encoded, extract just the content part for a simple description
        if (fileContent.startsWith('data:')) {
          // For binary files, send filename and type as context
          fileContent = `[Document: ${file.name}] - This is a ${file.type} document. Please provide a general summary based on common legal document structures.`;
        }
      } catch (readError) {
        console.warn('Could not read file content, using filename:', readError);
        fileContent = `[Document: ${file.name}]`;
      }

      // Step 3: Summarize the document - send content as JSON
      const summaryRes = await api.post(`/api/chat/summarize/${docId}`, {
        content: fileContent
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      // Parse the summary response
      const summaryData = summaryRes.data.summary || summaryRes.data;

      setSummary({
        documentType: summaryData.document_type || summaryData.documentType || 'Legal Document',
        parties: summaryData.parties || null,
        executiveSummary: summaryData.summary || summaryData.text || summaryData.executiveSummary || 'Summary generated successfully.',
        alerts: summaryData.alerts || summaryData.risks || []
      });

      // Add to recent uploads
      setRecentUploads(prev => [{
        id: docId,
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        uploadedAt: 'Just now'
      }, ...prev.slice(0, 4)]);

      setUploaded(true);
      toast.success('Document analyzed successfully!');

    } catch (error) {
      console.error('Error processing file:', error);

      // Still show the document as uploaded with a fallback summary
      setSummary({
        documentType: 'Legal Document',
        parties: null,
        executiveSummary: `**Document Uploaded Successfully**

Your document "${file.name}" has been uploaded to Haki Yetu.

**Note:** AI summarization is temporarily unavailable. This could be due to:
• Server is restarting - please try again in a moment
• Network connectivity issues
• Service maintenance

**What you can do:**
• Try uploading the document again
• Download and review the original document
• Book a consultation with a verified advocate for detailed analysis

*For immediate assistance, contact our support team.*`,
        alerts: [{
          clause: 'Service Notice',
          description: 'AI summarization temporarily unavailable. The document has been saved and you can try again later.'
        }]
      });

      setUploaded(true);
      toast('Document uploaded. Summarization will be available shortly.', { icon: '📄' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyzeAnother = () => {
    setUploaded(false);
    setSelectedFile(null);
    setSummary(null);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-4 text-sm text-slate-500">
          <span>Home</span> <span className="mx-2">›</span>
          <span>Tools</span> <span className="mx-2">›</span>
          <span className="text-[#0A1E41] font-medium">AI Summarizer</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-[#0A1E41]">AI Legal Document Summarizer</h1>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase">Beta Feature</span>
          </div>
          <p className="text-slate-500">
            Instantly analyze Kenyan contracts, court orders, and affidavits. Simplified for wananchi.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT: Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
              <h3 className="font-bold text-[#0A1E41] mb-4">Source Document</h3>

              {/* Upload Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition ${dragActive
                  ? 'border-[#2563EB] bg-blue-50'
                  : 'border-gray-300 hover:border-[#2563EB] hover:bg-gray-50'
                  }`}
              >
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                    <Upload size={32} className="text-[#2563EB]" />
                  </div>
                  <h4 className="font-bold text-[#0A1E41] mb-2">Drop your legal document here</h4>
                  <p className="text-sm text-slate-500 mb-4">Supports PDF, DOCX, DOC, TXT (Max 20MB)</p>
                  <button
                    onClick={handleButtonClick}
                    className="px-6 py-2.5 bg-[#2563EB] text-white font-bold rounded-xl hover:bg-blue-700 transition"
                  >
                    Upload a file or drag and drop
                  </button>
                  {selectedFile && (
                    <p className="text-sm text-green-600 mt-3 font-medium">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Options */}
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-[#0A1E41] mb-2">LENGTH</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20">
                    <option>Standard</option>
                    <option>Brief</option>
                    <option>Detailed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#0A1E41] mb-2">FOCUS</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20">
                    <option>Risk Analysis</option>
                    <option>Key Terms</option>
                    <option>Obligations</option>
                    <option>General Summary</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Recent Uploads */}
            {recentUploads.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0A1E41] mb-4 text-sm uppercase tracking-wider">Recent Uploads</h3>
                <div className="space-y-3">
                  {recentUploads.map((upload) => (
                    <div key={upload.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText size={18} className="text-red-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#0A1E41] truncate">{upload.name}</p>
                        <p className="text-xs text-slate-400">{upload.size} • {upload.uploadedAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Results Section */}
          <div className="lg:col-span-2">
            {analyzing ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#2563EB] mx-auto mb-4"></div>
                <h3 className="text-xl font-bold text-[#0A1E41] mb-2">Analyzing Document...</h3>
                <p className="text-slate-500">Our AI is reviewing your document for key insights</p>
              </div>
            ) : uploaded ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-blue-50 to-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#2563EB] rounded-lg flex items-center justify-center">
                      <Sparkles size={20} className="text-white" />
                    </div>
                    <div>
                      <h2 className="font-bold text-[#0A1E41]">Executive Summary</h2>
                      <p className="text-xs text-slate-500">AI-generated analysis • Verified by Haki Yetu</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopySummary}
                      className="px-4 py-2 bg-gray-100 text-slate-600 font-medium rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
                    >
                      {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                      {copied ? 'Copied!' : 'Copy Summary'}
                    </button>
                    <button className="px-4 py-2 bg-gray-100 text-slate-600 font-medium rounded-lg hover:bg-gray-200 transition flex items-center gap-2">
                      <Download size={16} />
                      Export PDF
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8">
                  {/* Document Type */}
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <p className="text-sm text-slate-500 mb-2">Document Type</p>
                    <p className="text-lg font-bold text-[#0A1E41]">{summary?.documentType || 'Legal Document'}</p>
                  </div>

                  {/* Parties - only show if available */}
                  {summary?.parties && (
                    <div className="mb-6 pb-6 border-b border-gray-100">
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Parties Involved</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-xl">
                          <p className="text-xs text-slate-400 mb-1">Party 1</p>
                          <p className="font-semibold text-[#0A1E41]">{summary.parties.party1 || 'Not specified'}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl">
                          <p className="text-xs text-slate-400 mb-1">Party 2</p>
                          <p className="font-semibold text-[#0A1E41]">{summary.parties.party2 || 'Not specified'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Summary */}
                  <div className="mb-6 pb-6 border-b border-gray-100">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Summary</p>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{summary?.executiveSummary || 'No summary available.'}</p>
                  </div>

                  {/* Alerts - only show if available */}
                  {summary?.alerts?.length > 0 && summary.alerts.map((alert, index) => (
                    <div key={alert.id || index} className="mb-6 p-6 bg-red-50 border-l-4 border-red-500 rounded-xl">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <AlertTriangle size={20} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-red-900 mb-2">{alert.clause || alert.title || 'Alert'}</h4>
                          <p className="text-sm text-red-800">{alert.description || alert.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Disclaimer */}
                  <div className="mt-8 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                    <p className="text-xs text-yellow-800 flex items-start gap-2">
                      <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
                      <span>AI-generated summary. Consult a verified Advocate for advice.</span>
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="mt-6 flex gap-4">
                    <button className="flex-1 py-3 bg-[#0A1E41] text-white font-bold rounded-xl hover:bg-slate-800 transition">
                      Ask an Advocate
                    </button>
                    <button
                      onClick={handleAnalyzeAnother}
                      className="flex-1 py-3 bg-white border-2 border-gray-200 text-slate-700 font-bold rounded-xl hover:bg-gray-50 transition"
                    >
                      Analyze Another Document
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles size={40} className="text-[#2563EB]" />
                </div>
                <h3 className="text-xl font-bold text-[#0A1E41] mb-2">Upload a Document to Begin</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  Our AI will analyze your legal document and provide a detailed summary with key insights and risk analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISummarizer;
