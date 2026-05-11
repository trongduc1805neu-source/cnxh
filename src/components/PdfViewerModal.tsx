import React, { useEffect } from 'react';
import { X, ExternalLink, Info } from 'lucide-react';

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
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-hairline bg-surface shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-ink truncate pr-4">{title}</h2>
          <div className="flex items-center gap-1 sm:gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 text-[13px] sm:text-sm font-semibold text-primary bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors mr-1 sm:mr-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">Mở trong thẻ mới</span>
              <span className="sm:hidden">Mở đầy đủ</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-slate hover:text-ink hover:bg-black/5 rounded-full transition-colors shrink-0"
              title="Đóng (Esc)"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Warning */}
        <div className="sm:hidden bg-amber-50 border-b border-amber-100 px-4 py-2 flex items-start gap-2 shrink-0">
          <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-800 leading-snug">
            Nếu bạn chỉ xem được trang đầu tiên, hãy bấm nút <strong>Mở đầy đủ</strong> ở trên cùng để xem bằng trình duyệt nhé.
          </p>
        </div>

        {/* Body / Iframe */}
        <div className="flex-1 w-full bg-slate-100 overflow-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
          <iframe
            src={`${fileUrl}#view=FitH&toolbar=0`}
            className="w-full h-full border-none min-h-[60vh] sm:min-h-full block"
            title={title}
          />
        </div>
      </div>
    </div>
  );
}
