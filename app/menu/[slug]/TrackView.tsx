'use client';

import { useEffect } from 'react';

export default function TrackView({ menuId }: { menuId: string }) {
  useEffect(() => {
    const track = async () => {
      try {
        await fetch(`/api/track-view/${menuId}`, { method: 'POST' });
      } catch (err) {
        // Silently fail - don't break the user experience
        console.debug('Analytics tracking failed:', err);
      }
    };
    track();
  }, [menuId]);

  return null;
}