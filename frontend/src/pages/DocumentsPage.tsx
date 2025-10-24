/**
 * Documents Page - Document vault and management
 */

import { useState } from 'react';
import { FileText, Upload, Download, Eye, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const SAMPLE_DOCUMENTS = [
  {
    id: 1,
    name: 'Undergraduate Transcript.pdf',
    category: 'Academic',
    uploadDate: '2025-10-15',
    size: '2.4 MB',
    status: 'verified' as const,
  },
  {
    id: 2,
    name: 'IELTS Score Report.pdf',
    category: 'Test Scores',
    uploadDate: '2025-10-18',
    size: '1.1 MB',
    status: 'verified' as const,
  },
  {
    id: 3,
    name: 'Statement of Purpose - Draft.docx',
    category: 'Essays',
    uploadDate: '2025-10-20',
    size: '45 KB',
    status: 'pending' as const,
  },
  {
    id: 4,
    name: 'Recommendation Letter - Prof. Smith.pdf',
    category: 'LORs',
    uploadDate: '2025-10-21',
    size: '890 KB',
    status: 'verified' as const,
  },
  {
    id: 5,
    name: 'Passport Copy.pdf',
    category: 'Identity',
    uploadDate: '2025-10-10',
    size: '3.2 MB',
    status: 'verified' as const,
  },
];

export default function DocumentsPage() {
  const [documents] = useState(SAMPLE_DOCUMENTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(documents.map(d => d.category)))];
  const filteredDocs = selectedCategory === 'all'
    ? documents
    : documents.filter(d => d.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E3F2FD] via-white to-[#F5F5F5] p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#1A237E] mb-2">Document Vault</h1>
            <p className="text-gray-600">
              Securely store and manage your study abroad documents
            </p>
          </div>
          <button className="px-6 py-3 bg-gradient-to-r from-[#1A237E] to-[#3949AB] text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Document
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#1A237E]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
                <p className="text-sm text-gray-600">Total Documents</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {documents.filter(d => d.status === 'verified').length}
                </p>
                <p className="text-sm text-gray-600">Verified</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {documents.filter(d => d.status === 'pending').length}
                </p>
                <p className="text-sm text-gray-600">Pending Review</p>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1A237E] text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat === 'all' ? 'All Documents' : cat}
            </button>
          ))}
        </div>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all"
            >
              {/* Document Icon */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#1A237E]" />
                </div>
                <div
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    doc.status === 'verified'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {doc.status === 'verified' ? 'Verified' : 'Pending'}
                </div>
              </div>

              {/* Document Info */}
              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{doc.name}</h3>
              <div className="space-y-1 text-xs text-gray-600 mb-4">
                <p>Category: {doc.category}</p>
                <p>Size: {doc.size}</p>
                <p>Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm">
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                <button className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Upload Zone */}
        <div className="mt-8 bg-white border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#1A237E] transition-colors cursor-pointer">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Drop files here or click to upload
          </p>
          <p className="text-sm text-gray-500">
            Supports PDF, DOCX, JPG, PNG up to 10MB
          </p>
        </div>
      </div>
    </div>
  );
}
