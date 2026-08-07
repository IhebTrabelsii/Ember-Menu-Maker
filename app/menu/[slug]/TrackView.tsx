'use client';

import { useEffect } from 'react';

export default function TrackView({ menuId }: { menuId: string }) {
  useEffect(() => {
    const track = async () => {
      try {
        await fetch(`/api/track-view/${menuId}`, {
          method: 'POST',
        });
      } catch (error) {
        // Silent fail – don't break the menu for the user
        console.error('Tracking error:', error);
      }
    };

    track();
  }, [menuId]);

  return null;
}