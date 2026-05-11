import React, { useEffect, useState } from 'react';
import { X, ExternalLink, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  title?: string;
}

export default function PdfViewerModal({ isOpen, onClose, fileUrl, title = 'Xem Giáo Trình' }: PdfViewerModalProps) {
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [containerWidth, setContainerWidth] = useState<number>();
  const [isLoading, setIsLoading] = useState(true);

  // Measure container for optimal mobile scaling
  const onWrapperRef = (ref: HTMLDivElement | null) => {
    if (ref) {
      setContainerWidth(ref.getBoundingClientRect().width);
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
      // Reset state on open
      setPageNumber(1);
      setScale(1.0);
      setIsLoading(true);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, fileUrl]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setIsLoading(false);
  }

  function changePage(offset: number) {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  }

  function previousPage() {
    changePage(-1);
  }

  function nextPage() {
    changePage(1);
  }

  function zoomIn() {
    setScale(prev => Math.min(prev + 0.2, 3.0));
  }

  function zoomOut() {
    setScale(prev => Math.max(prev - 0.2, 0.5));
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div 
        className="relative w-full h-full sm:h-[95vh] sm:max-w-6xl sm:rounded-2xl bg-surface flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-hairline bg-surface shrink-0 z-10">
          <h2 className="text-base sm:text-lg font-bold text-ink truncate pr-4">{title}</h2>
          <div className="flex items-center gap-1 sm:gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-semibold text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Mở chế độ đầy đủ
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

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b border-hairline bg-surface-soft shrink-0 gap-2 overflow-x-auto z-10">
          <div className="flex items-center gap-1">
            <button
              disabled={pageNumber <= 1}
              onClick={previousPage}
              className="p-2 rounded-md hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent text-ink transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-ink min-w-[70px] text-center">
              {pageNumber} / {numPages || '--'}
            </span>
            <button
              disabled={pageNumber >= (numPages || 1)}
              onClick={nextPage}
              className="p-2 rounded-md hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent text-ink transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1 max-w-[200px] sm:max-w-none ml-auto">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.6}
              className="p-2 rounded-md hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent text-ink transition-colors"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate w-12 text-center select-none hidden sm:inline-block">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              disabled={scale >= 3.0}
              className="p-2 rounded-md hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent text-ink transition-colors"
              title="Phóng to"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Body */}
        <div 
          className="flex-1 w-full bg-slate-100 overflow-auto relative flex justify-center custom-scrollbar" 
          ref={onWrapperRef}
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="py-6 px-4 md:px-8 min-h-max flex flex-col items-center">
            <Document
              file={fileUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex flex-col items-center justify-center p-10 text-slate">
                  <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                  <p className="font-medium">Đang tải tài liệu...</p>
                </div>
              }
              error={
                <div className="p-8 text-center text-rose-500 bg-white rounded-xl shadow-sm border border-rose-100 max-w-sm mt-10">
                  <p className="font-semibold mb-2">Lỗi tải PDF</p>
                  <p className="text-sm mb-4">Không thể hiển thị tài liệu này. Vui lòng tải lại trang hoặc mở trong trình duyệt gốc.</p>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-sm font-semibold transition-colors">
                    Mở trình duyệt gốc
                  </a>
                </div>
              }
              className="flex flex-col items-center"
            >
              {numPages && containerWidth && (
                <div className="shadow-[0_2px_12px_rgba(0,0,0,0.1)] rounded-sm overflow-hidden bg-white ring-1 ring-hairline relative">
                  <Page 
                    pageNumber={pageNumber} 
                    scale={scale}
                    width={containerWidth ? Math.min(containerWidth - 32, 1000) : undefined}
                    className="max-w-full"
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                    loading={
                      <div className="flex items-center justify-center w-full h-[600px] text-slate">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    }
                  />
                  
                  {/* Invisible touch zones for easy mobile navigation */}
                  <div 
                    className="absolute top-0 bottom-0 left-0 w-1/4 z-10 cursor-pointer" 
                    onClick={(e) => {
                      if (pageNumber > 1) { 
                        e.preventDefault(); 
                        previousPage(); 
                      }
                    }} 
                    title="Trang trước"
                  />
                  <div 
                    className="absolute top-0 bottom-0 right-0 w-1/4 z-10 cursor-pointer" 
                    onClick={(e) => {
                      if (pageNumber < numPages) { 
                        e.preventDefault(); 
                        nextPage(); 
                      }
                    }} 
                    title="Trang sau"
                  />
                </div>
              )}
            </Document>
            
            {!isLoading && (
              <div className="mt-6 text-sm text-slate md:hidden pb-10 text-center">
                Nhấn cạnh trái/phải tài liệu để chuyển trang
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
