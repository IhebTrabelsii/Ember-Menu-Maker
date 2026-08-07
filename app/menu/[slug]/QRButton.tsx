'use client';

import { useState } from 'react';
import QRCode from 'qrcode';

export default function QRButton({ menuId }: { menuId: string }) {
  const [qrDataURL, setQrDataURL] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);

  const generateQR = async () => {
    const url = `${window.location.origin}/menu/${menuId}`;
    const data = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#ffffff',
        light: '#000000'
      }
    });
    setQrDataURL(data);
    setShowQR(true);
  };

  const downloadQR = () => {
    if (!qrDataURL) return;
    const link = document.createElement('a');
    link.download = `menu-qr-code.png`;
    link.href = qrDataURL;
    link.click();
  };

  return (
    <div>
      <button
        onClick={generateQR}
        className="bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-[#2a2a2a] text-white px-6 py-2.5 rounded-lg transition text-sm font-medium"
      >
        📱 Generate QR Code
      </button>
      
      {showQR && qrDataURL && (
        <div className="mt-4 p-4 bg-white rounded-lg inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataURL} alt="QR Code" className="w-48 h-48" />
          <button
            onClick={downloadQR}
            className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg text-sm transition block w-full"
          >
            Download QR
          </button>
        </div>
      )}
    </div>
  );
}