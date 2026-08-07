'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import LogoUpload from './logo-upload';

/* ------------------------------------------------------------------ */
/*  Design tokens — shared with the marketing site and public menu     */
/* ------------------------------------------------------------------ */
const themeVars: React.CSSProperties = {
  ['--ink' as any]: '#0F0D0C',
  ['--surface' as any]: '#1B1613',
  ['--surface-raised' as any]: '#221C18',
  ['--line' as any]: '#2E2521',
  ['--paper' as any]: '#F5EFE6',
  ['--muted' as any]: '#A79A8D',
  ['--ember' as any]: '#D6482F',
  ['--ember-hover' as any]: '#B93A24',
  ['--gold' as any]: '#C9A24B',
  ['--success' as any]: '#6B9080',
  ['--error' as any]: '#C9463C',
  ['--font-display' as any]: "'Fraunces', Georgia, serif",
  ['--font-mono' as any]: "'IBM Plex Mono', ui-monospace, monospace",
};

const TEMPLATES = [
  { id: 'modern', label: 'Modern', description: 'Clean lines, dark surfaces, contemporary type.', swatchBg: '#1a1a1a', swatchAccent: '#e11d48', swatchText: '#ffffff' },
  { id: 'vintage', label: 'Vintage', description: 'Warm sepia tones, old-world charm.', swatchBg: '#2a1f14', swatchAccent: '#c9a24b', swatchText: '#e8d5b8' },
  { id: 'minimalist', label: 'Minimalist', description: 'White space, quiet typography.', swatchBg: '#ffffff', swatchAccent: '#111827', swatchText: '#111827' },
  { id: 'neon', label: 'Neon', description: 'Electric contrast, after-dark energy.', swatchBg: '#0a0a1a', swatchAccent: '#ff00ff', swatchText: '#00ffcc' },
];

const COLOR_PRESETS = [
  { hex: '#e11d48', label: 'Rose' },
  { hex: '#D6482F', label: 'Ember' },
  { hex: '#B8862E', label: 'Gold' },
  { hex: '#4F7A5B', label: 'Forest' },
  { hex: '#3D6E93', label: 'Ocean' },
  { hex: '#6B4E9E', label: 'Royal' },
];

const FIELDS_TO_TRACK = ['shop_name', 'shop_description', 'primary_color', 'template_style', 'language', 'is_public'] as const;

function pickFields(source: any) {
  const out: Record<string, any> = {};
  FIELDS_TO_TRACK.forEach((f) => (out[f] = source?.[f]));
  return out;
}

/* ------------------------------------------------------------------ */
/*  Small primitives                                                    */
/* ------------------------------------------------------------------ */
function Icon({ name, className = 'w-4 h-4' }: { name: 'check' | 'external' | 'copy' | 'info' | 'alert'; className?: string }) {
  const paths: Record<string, string> = {
    check: 'M20 6 9 17l-5-5',
    external: 'M14 3h7v7M21 3l-9 9M5 5h6M5 5v14h14v-6',
    copy: 'M9 9h10v10H9V9Zm-4-4h10v4H7v8H5V5Z',
    info: 'M12 8v.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    alert: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a1 1 0 0 0 .86 1.5h18.64a1 1 0 0 0 .86-1.5L13.71 3.86a1 1 0 0 0-1.72 0Z',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={paths[name]} />
    </svg>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0"
      style={{ backgroundColor: checked ? 'var(--ember)' : 'var(--line)' }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
        style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--line)] rounded-xl p-5 md:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
        {description && <p className="text-sm text-[var(--muted)] mt-1">{description}</p>}
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-200 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-xs text-[var(--muted)] mt-1.5">{hint}</p>}
    </div>
  );
}

const inputClass =
  'w-full px-4 py-2.5 bg-[var(--ink)] border border-[var(--line)] rounded-lg focus:ring-2 focus:ring-[var(--ember)] focus:border-transparent text-white placeholder-gray-600 outline-none transition';

export default function SettingsPage() {
  const [menu, setMenu] = useState<any>(null);
  const [savedMenu, setSavedMenu] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('menus')
        .select('*')
        .eq('profile_id', user.id)
        .single();

      setMenu(data);
      setSavedMenu(data);
      setLoading(false);
    };

    loadData();
  }, []);

  const isDirty = useMemo(() => {
    if (!menu || !savedMenu) return false;
    return JSON.stringify(pickFields(menu)) !== JSON.stringify(pickFields(savedMenu));
  }, [menu, savedMenu]);

  const handleSave = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    if (!menu) return;

    setSaving(true);
    setStatus(null);

    const { error } = await supabase
      .from('menus')
      .update({
        shop_name: menu.shop_name,
        shop_description: menu.shop_description,
        primary_color: menu.primary_color,
        template_style: menu.template_style,
        language: menu.language,
        is_public: menu.is_public,
      })
      .eq('id', menu.id);

    if (error) {
      setStatus({ type: 'error', text: `Could not save your changes: ${error.message}` });
    } else {
      setStatus({ type: 'success', text: 'Settings saved. Your live menu is up to date.' });
      setSavedMenu(menu);
    }
    setSaving(false);
  };

  const handleDiscard = () => {
    setMenu(savedMenu);
    setStatus(null);
  };

  const handleLogoUpdate = (url: string) => {
    setMenu({ ...menu, logo_url: url });
    setSavedMenu((prev: any) => ({ ...prev, logo_url: url }));
  };

  const handleCopyLink = async () => {
    if (!menu) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/menu/${menu.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access denied — silently ignore, the link is still visible.
    }
  };

  if (loading) {
    return (
      <div style={themeVars} className="flex justify-center items-center h-64">
        <div className="w-6 h-6 border-2 border-[var(--line)] border-t-[var(--ember)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!menu) {
    return (
      <div style={themeVars} className="flex items-center gap-2 text-[var(--error)] bg-[var(--error)]/10 border border-[var(--error)]/30 rounded-lg p-4 max-w-md">
        <Icon name="alert" className="w-4 h-4 shrink-0" />
        <p className="text-sm">No menu found. Please create one first.</p>
      </div>
    );
  }

  const activeTemplate = TEMPLATES.find((t) => t.id === menu.template_style) || TEMPLATES[0];
  const accentColor = menu.primary_color || '#e11d48';

  return (
    <div style={themeVars} className="pb-24">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] mb-1" style={{ fontFamily: 'var(--font-mono)' }}>
          Dashboard
        </p>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
          Settings
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Control how your restaurant and menu appear to guests.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Left column — settings */}
        <div className="space-y-6 min-w-0">
          <Section title="Restaurant profile" description="The name and description shown at the top of your menu.">
            <Field label="Restaurant name">
              <input
                type="text"
                value={menu.shop_name || ''}
                onChange={(e) => setMenu({ ...menu, shop_name: e.target.value })}
                className={inputClass}
                placeholder="e.g. La Marsa Bistro"
              />
            </Field>

            <Field label="Description" hint="A short line about your cuisine — shown under your name.">
              <input
                type="text"
                value={menu.shop_description || ''}
                onChange={(e) => setMenu({ ...menu, shop_description: e.target.value })}
                className={inputClass}
                placeholder="What kind of food do you serve?"
              />
            </Field>

            <Field label="Logo">
              <LogoUpload
                menuId={menu.id}
                currentLogoUrl={menu.logo_url}
                onLogoUpdate={handleLogoUpdate}
              />
            </Field>
          </Section>

          <Section title="Appearance" description="Choose a template and an accent color for your menu.">
            <Field label="Template style">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {TEMPLATES.map((tpl) => {
                  const active = menu.template_style === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setMenu({ ...menu, template_style: tpl.id })}
                      className={`text-left rounded-lg border p-3 transition ${
                        active ? 'border-[var(--ember)] bg-[var(--ember)]/10' : 'border-[var(--line)] hover:border-gray-500'
                      }`}
                    >
                      <div
                        className="h-10 rounded-md border flex items-center px-2 gap-1.5 mb-2"
                        style={{ backgroundColor: tpl.swatchBg, borderColor: 'rgba(255,255,255,0.08)' }}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tpl.swatchAccent }} />
                        <span className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: tpl.swatchText, opacity: 0.35 }} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${active ? 'text-white' : 'text-gray-300'}`}>{tpl.label}</span>
                        {active && <Icon name="check" className="w-3.5 h-3.5 text-[var(--ember)]" />}
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5 leading-snug">{tpl.description}</p>
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Accent color" hint="Used for prices, badges, and highlights across your menu.">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    aria-label={c.label}
                    onClick={() => setMenu({ ...menu, primary_color: c.hex })}
                    className="w-8 h-8 rounded-full border-2 transition"
                    style={{
                      backgroundColor: c.hex,
                      borderColor: accentColor.toLowerCase() === c.hex.toLowerCase() ? 'white' : 'transparent',
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setMenu({ ...menu, primary_color: e.target.value })}
                  className="w-11 h-11 border border-[var(--line)] rounded-lg cursor-pointer bg-[var(--ink)] shrink-0"
                />
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => setMenu({ ...menu, primary_color: e.target.value })}
                  className={inputClass}
                  placeholder="#e11d48"
                />
              </div>
            </Field>
          </Section>

          <Section title="Language & region" description="Sets reading direction and menu-wide text alignment.">
            <div className="flex gap-3">
              {[
                { id: 'en', label: 'English' },
                { id: 'ar', label: 'العربية' },
              ].map((lang) => {
                const active = menu.language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setMenu({ ...menu, language: lang.id })}
                    className={`px-4 py-2 rounded-lg border text-sm transition ${
                      active ? 'border-[var(--ember)] bg-[var(--ember)]/10 text-white' : 'border-[var(--line)] text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
            {menu.language === 'ar' && (
              <p className="text-xs text-[var(--muted)] flex items-center gap-1.5">
                <Icon name="info" className="w-3.5 h-3.5 shrink-0" /> Your menu will display right-to-left automatically.
              </p>
            )}
          </Section>

          <Section title="Visibility" description="Control who can open your menu link.">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-200">
                  {menu.is_public ? 'Public' : 'Private'}
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5 max-w-sm">
                  {menu.is_public
                    ? 'Anyone with the link or QR code can view this menu.'
                    : 'Only you, signed in, can view this menu right now.'}
                </p>
              </div>
              <Toggle
                checked={!!menu.is_public}
                onChange={() => setMenu({ ...menu, is_public: !menu.is_public })}
                label="Toggle menu visibility"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={`/menu/${menu.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ember)] hover:text-[var(--ember-hover)] transition"
              >
                View live menu <Icon name="external" className="w-3.5 h-3.5" />
              </a>
              <span className="text-[var(--line)]">·</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-white transition"
              >
                <Icon name="copy" className="w-3.5 h-3.5" /> {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
          </Section>

          {status && (
            <div
              className="flex items-start gap-2 text-sm p-3.5 rounded-lg border"
              style={
                status.type === 'success'
                  ? { backgroundColor: 'rgba(107,144,128,0.1)', borderColor: 'rgba(107,144,128,0.35)', color: 'var(--success)' }
                  : { backgroundColor: 'rgba(201,70,60,0.1)', borderColor: 'rgba(201,70,60,0.35)', color: 'var(--error)' }
              }
            >
              <Icon name={status.type === 'success' ? 'check' : 'alert'} className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{status.text}</span>
            </div>
          )}
        </div>

        {/* Right column — live preview */}
        <div className="lg:sticky lg:top-6">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--muted)] mb-3" style={{ fontFamily: 'var(--font-mono)' }}>
            Live preview
          </p>
          <div
            className="rounded-xl border p-6 text-center"
            style={{
              backgroundColor: activeTemplate.swatchBg,
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            {menu.logo_url && (
              <img src={menu.logo_url} alt="" className="h-12 mx-auto mb-3 object-contain" />
            )}
            <p
              className="text-[10px] uppercase tracking-[0.3em] mb-1.5"
              style={{ color: accentColor, fontFamily: 'var(--font-mono)' }}
            >
              Menu
            </p>
            <h3
              className="text-lg font-bold"
              style={{
                fontFamily: 'var(--font-display)',
                color: activeTemplate.id === 'minimalist' ? accentColor : activeTemplate.swatchText,
              }}
            >
              {menu.shop_name || 'Your Restaurant'}
            </h3>
            {menu.shop_description && (
              <p
                className="text-xs italic mt-1.5 opacity-80"
                style={{ color: activeTemplate.swatchText }}
              >
                {menu.shop_description}
              </p>
            )}
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <div className="flex items-center justify-between text-xs" style={{ color: activeTemplate.swatchText }}>
                <span className="opacity-80">Sample Dish</span>
                <span className="font-semibold" style={{ color: accentColor }}>12 DT</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-[var(--muted)] mt-3 text-center">
            Reflects unsaved changes — guests see this once you save.
          </p>
        </div>
      </form>

      {/* Sticky save bar */}
      {isDirty && (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-4 pb-4">
          <div className="flex items-center gap-3 bg-[var(--surface-raised)] border border-[var(--line)] rounded-xl px-4 py-3 shadow-2xl">
            <span className="text-sm text-gray-300 hidden sm:inline">You have unsaved changes</span>
            <button
              type="button"
              onClick={handleDiscard}
              className="text-sm text-[var(--muted)] hover:text-white px-3 py-1.5 transition"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="bg-[var(--ember)] hover:bg-[var(--ember-hover)] text-white px-5 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}