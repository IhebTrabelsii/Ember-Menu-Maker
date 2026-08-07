'use client';

import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';

interface LogoUploadProps {
  menuId: string;
  currentLogoUrl: string | null;
  onLogoUpdate: (url: string) => void;
}

export default function LogoUpload({ menuId, currentLogoUrl, onLogoUpdate }: LogoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be less than 2MB.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      // Update menu with logo URL
      const { error: updateError } = await supabase
        .from('menus')
        .update({ logo_url: publicUrl })
        .eq('id', menuId);

      if (updateError) throw updateError;

      onLogoUpdate(publicUrl);
      setUploading(false);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload logo.');
      setUploading(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!confirm('Remove your logo?')) return;

    try {
      const { error } = await supabase
        .from('menus')
        .update({ logo_url: null })
        .eq('id', menuId);

      if (error) throw error;

      onLogoUpdate('');
    } catch (err: any) {
      console.error('Remove error:', err);
      setError(err.message || 'Failed to remove logo.');
    }
  };

  return (
    <div className="bg-[#1a1a1a] rounded-xl border border-[#2a2a2a] p-6">
      <h3 className="text-white font-medium mb-2">Restaurant Logo</h3>
      <p className="text-gray-400 text-sm mb-4">
        Upload your restaurant logo. It will appear on your public menu.
      </p>

      <div className="flex items-center gap-6 flex-wrap">
        {currentLogoUrl && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={currentLogoUrl} 
              alt="Restaurant logo" 
              className="h-20 w-auto object-contain bg-white rounded-lg p-2"
            />
            <button
              onClick={handleRemoveLogo}
              className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
            >
              ✕
            </button>
          </div>
        )}

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
            id="logo-upload"
          />
          <label
            htmlFor="logo-upload"
            className={`cursor-pointer bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white px-4 py-2 rounded-lg transition inline-block ${
              uploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {uploading ? 'Uploading...' : currentLogoUrl ? 'Change Logo' : 'Upload Logo'}
          </label>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500 mt-3">{error}</p>
      )}

      <p className="text-xs text-gray-500 mt-3">
        Recommended: Square image, PNG or JPG, max 2MB.
      </p>
    </div>
  );
}