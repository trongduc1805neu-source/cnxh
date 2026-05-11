import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  title?: string;
}

export default function PdfViewerModal({ isOpen, onClose, fileUrl, title = 'Xem Giáo Trình' }: PdfViewerModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm sm:p-6">
      <div 
        className="relative w-full max-w-6xl h-full max-h-[90vh] bg-surface rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline bg-surface shrink-0">
          <h2 className="text-xl font-bold text-ink truncate pr-4">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-slate hover:text-ink hover:bg-black/5 rounded-full transition-colors"
            title="Đóng (Esc)"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body / Iframe */}
        <div className="flex-1 w-full bg-slate-100">
          <iframe
            src={`${fileUrl}#toolbar=0`}
            className="w-full h-full border-none"
            title={title}
          />
        </div>
      </div>
    </div>
  );
}
