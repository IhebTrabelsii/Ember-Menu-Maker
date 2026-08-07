'use client';

import { useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, X, Download, Copy } from 'lucide-react';

export default function QRButton({ menuId }: { menuId: string }) {
  const [qrDataURL, setQrDataURL] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateQR = async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    try {
      const url = `${window.location.origin}/menu/${menuId}`;
      const data = await QRCode.toDataURL(url, {
        width: 400,
        margin: 2,
        color: {
          dark: '#1a1410',
          light: '#ffffff'
        }
      });
      setQrDataURL(data);
      setShowQR(true);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQR = () => {
    if (!qrDataURL) return;
    const link = document.createElement('a');
    link.download = `menu-qr-${menuId}.png`;
    link.href = qrDataURL;
    link.click();
  };

  const copyURL = async () => {
    const url = `${window.location.origin}/menu/${menuId}`;
    try {
      await navigator.clipboard.writeText(url);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={generateQR}
        disabled={isGenerating}
        className="group relative inline-flex items-center gap-2.5 px-5 py-2.5 
                   bg-[#1a1410] hover:bg-[#2a1f1a] 
                   border border-[#e5be63]/20 hover:border-[#e5be63]/40
                   text-[#f5eee6] hover:text-[#e5be63]
                   rounded-xl transition-all duration-300
                   font-medium text-sm tracking-wide
                   shadow-lg shadow-black/20 hover:shadow-[#e5be63]/5
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <QrCode className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
        <span>{isGenerating ? 'Generating...' : 'Table QR'}</span>
        {!isGenerating && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#e5be63] animate-pulse" />
        )}
      </button>

      {showQR && qrDataURL && (
        <div className="absolute top-full mt-3 right-0 z-50 w-72 p-5 
                      bg-[#1a1410] border border-[#e5be63]/20 rounded-2xl
                      shadow-2xl shadow-black/60 backdrop-blur-sm
                      animate-in fade-in slide-in-from-top-2 duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[#f5eee6] font-serif text-sm tracking-wide">
              Scan to View Menu
            </h3>
            <button
              onClick={() => setShowQR(false)}
              className="text-[#7a6b60] hover:text-[#f5eee6] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative bg-white rounded-xl p-3 shadow-inner shadow-black/20">
            <img 
              src={qrDataURL} 
              alt="QR Code for menu" 
              className="w-full aspect-square object-contain"
            />
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#e5be63]/30 rounded-tl" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#e5be63]/30 rounded-tr" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#e5be63]/30 rounded-bl" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#e5be63]/30 rounded-br" />
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={downloadQR}
              className="flex-1 inline-flex items-center justify-center gap-2 
                       bg-[#e5be63] hover:bg-[#d4a94a] 
                       text-[#1a1410] font-medium text-xs
                       px-4 py-2 rounded-lg transition-all duration-200
                       shadow-lg shadow-[#e5be63]/20 hover:shadow-[#e5be63]/40"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              onClick={copyURL}
              className="flex-1 inline-flex items-center justify-center gap-2 
                       bg-[#2a1f1a] hover:bg-[#3a2f2a]
                       text-[#f5eee6] font-medium text-xs
                       px-4 py-2 rounded-lg transition-all duration-200
                       border border-[#e5be63]/10 hover:border-[#e5be63]/30"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Link
            </button>
          </div>

          <div className="mt-3 px-3 py-1.5 bg-black/30 rounded-lg">
            <p className="text-[#7a6b60] text-[10px] truncate font-mono tracking-tight">
              {`${window.location.origin}/menu/${menuId}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}