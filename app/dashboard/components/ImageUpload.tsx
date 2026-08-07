'use client';

import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';

interface ImageUploadProps {
  itemId: string;
  currentImageUrl: string | null;
  onImageUpdate: (url: string) => void;
  onImageRemove: () => void;
}

export default function ImageUpload({ 
  itemId, 
  currentImageUrl, 
  onImageUpdate,
  onImageRemove 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be less than 2MB.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `items/${user.id}/${itemId}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('menu-images')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('menu_items')
        .update({ image_url: publicUrl })
        .eq('id', itemId);

      if (updateError) throw updateError;

      onImageUpdate(publicUrl);
      setUploading(false);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image.');
      setUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!confirm('Remove this image?')) return;

    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ image_url: null })
        .eq('id', itemId);

      if (error) throw error;

      onImageRemove();
    } catch (err: any) {
      console.error('Remove error:', err);
      setError(err.message || 'Failed to remove image.');
    }
  };

  return (
    <div className="mt-2">
      <div className="flex items-center gap-3 flex-wrap">
        {currentImageUrl && (
          <div className="relative">
            {}
            <img 
              src={currentImageUrl} 
              alt="Menu item" 
              className="w-20 h-20 object-cover rounded-lg border border-[#2a2a2a]"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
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
            id={`image-upload-${itemId}`}
          />
          <label
            htmlFor={`image-upload-${itemId}`}
            className={`cursor-pointer bg-[#2a2a2a] hover:bg-[#3a3a3a] text-white px-3 py-1.5 rounded-lg text-sm transition inline-block ${
              uploading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {uploading ? 'Uploading...' : currentImageUrl ? 'Change Image' : 'Add Image'}
          </label>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500 mt-2">{error}</p>
      )}
    </div>
  );
}