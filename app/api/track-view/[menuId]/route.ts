import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ menuId: string }> }
) {
  const { menuId } = await params;

  try {
    const today = new Date().toISOString().split('T')[0];

    const { data: existing } = await supabase
      .from('menu_views')
      .select('id, views')
      .eq('menu_id', menuId)
      .eq('view_date', today)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('menu_views')
        .update({ views: existing.views + 1 })
        .eq('id', existing.id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('menu_views')
        .insert({
          menu_id: menuId,
          view_date: today,
          views: 1,
        });

      if (error) throw error;
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Track view error:', err);
    return NextResponse.json({ error: 'Failed to track view' }, { status: 500 });
  }
}