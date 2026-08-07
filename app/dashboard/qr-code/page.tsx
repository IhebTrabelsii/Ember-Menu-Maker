'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import QRCode from 'qrcode';

export default function QRCodePage() {
  const [menuId, setMenuId] = useState<string | null>(null);
  const [qrDataURL, setQrDataURL] = useState<string | null>(null);
  const [menuUrl, setMenuUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadMenuAndGenerateQR = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get user's menu
        const { data: menu, error } = await supabase
          .from('menus')
          .select('id')
          .eq('profile_id', user.id)
          .single();

        if (error || !menu) {
          console.error('No menu found:', error);
          setLoading(false);
          return;
        }

        const menuId = menu.id;
        setMenuId(menuId);

        // Build the public URL
        const url = `${window.location.origin}/menu/${menuId}`;
        setMenuUrl(url);

        // Generate QR code as data URL
        const qrData = await QRCode.toDataURL(url, {
          width: 400,
          margin: 2,
          color: {
            dark: '#ffffff',  // white QR code
            light: '#000000'  // black background
          }
        });
        setQrDataURL(qrData);
      } catch (err) {
        console.error('Error generating QR code:', err);
      } finally {
        setLoading(false);
      }
    };

    loadMenuAndGenerateQR();
  }, []);

  const handleDownloadQR = () => {
    if (!qrDataURL) return;
    const link = document.createElement('a');
    link.download = `menu-qr-code.png`;
    link.href = qrDataURL;
    link.click();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-400">Generating your QR code...</p>
      </div>
    );
  }

  if (!menuId) {
    return (
      <div className="bg-[#1a1a1a] rounded-xl border border-[#2a2a2a] p-8 text-center">
        <p className="text-gray-400">No menu found. Please create a menu first.</p>
        <a href="/dashboard" className="text-red-500 hover:underline mt-2 inline-block">
          Go to Menu Editor
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">📱 QR Code for Your Menu</h1>
        <p className="text-gray-400 text-sm">Print this QR code and put it on your tables. Customers scan to view your menu instantly.</p>
      </div>

      <div className="bg-[#1a1a1a] rounded-xl border border-[#2a2a2a] p-6 md:p-8 max-w-lg mx-auto">
        <div className="flex flex-col items-center">
          {/* QR Code Image */}
          <div className="bg-white p-4 rounded-lg mb-4">
            {qrDataURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={qrDataURL} 
                alt="QR Code for your menu" 
                className="w-64 h-64 md:w-72 md:h-72"
              />
            ) : (
              <div className="w-64 h-64 bg-gray-200 animate-pulse rounded"></div>
            )}
          </div>

          {/* Menu URL */}
          <div className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg p-3 mb-4">
            <p className="text-sm text-gray-400 text-center break-all">
              {menuUrl}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-3 justify-center w-full">
            <button
              onClick={handleDownloadQR}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download QR Code
            </button>

            <button
              onClick={handleCopyLink}
              className="bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white px-6 py-2.5 rounded-lg transition flex items-center gap-2"
            >
              {copied ? (
                <>
                  <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copy Link
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Tip: Print this QR code and place it on each table. Customers can scan it with their phone camera to view your menu.
          </p>
        </div>
      </div>

      {/* View Public Menu Link */}
      <div className="mt-6 text-center">
        <a
          href={`/menu/${menuId}`}
          target="_blank"
          className="text-red-500 hover:text-red-400 hover:underline font-medium"
        >
          🔗 View your live menu
        </a>
      </div>
    </div>
  );
}