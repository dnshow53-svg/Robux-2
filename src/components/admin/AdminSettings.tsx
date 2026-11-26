import { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import type { WebsiteSettings } from '../../types/store';

export function AdminSettings() {
  const { settings, saveWebsiteSettings, uploadImageAsset } = useStore();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpload = async (
    file: File | undefined,
    field: 'logoUrl' | 'faviconUrl' | 'heroBannerUrl'
  ) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const url = await uploadImageAsset(file, 'branding');
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      await saveWebsiteSettings(form);
      setSavedMsg('Website customization saved and applied live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Website Customization</h2>
          <p className="text-xs text-zinc-400">
            Update branding, colors, hero banner, payment numbers, FAQs, footer, and maintenance mode live.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white"
        >
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </div>

      {savedMsg ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-300">
          {savedMsg}
        </div>
      ) : null}
      {errorMsg ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      ) : null}

      {/* Branding & Theme */}
      <section className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Brand Identity &amp; Theme Colors
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-site-name" className="block text-xs text-zinc-300 mb-1">
              Website Name
            </label>
            <input
              id="set-site-name"
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="set-logo-url" className="block text-xs text-zinc-300 mb-1">
              Logo URL
            </label>
            <div className="flex gap-2">
              <input
                id="set-logo-url"
                type="text"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="https://..."
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <label className="rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 cursor-pointer flex items-center">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUpload(e.target.files?.[0], 'logoUrl')}
                />
              </label>
            </div>
          </div>
          <div>
            <label htmlFor="set-fav-url" className="block text-xs text-zinc-300 mb-1">
              Favicon URL
            </label>
            <div className="flex gap-2">
              <input
                id="set-fav-url"
                type="text"
                value={form.faviconUrl || ''}
                onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
                placeholder="https://..."
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <label className="rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 cursor-pointer flex items-center">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUpload(e.target.files?.[0], 'faviconUrl')}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-bg-color" className="block text-xs text-zinc-300 mb-1">
              Background Color
            </label>
            <div className="flex gap-2 items-center">
              <input
                id="set-bg-color"
                type="color"
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                className="h-9 w-12 rounded border border-white/10 bg-zinc-900"
              />
              <input
                type="text"
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white font-mono-num"
              />
            </div>
          </div>
          <div>
            <label htmlFor="set-pri-color" className="block text-xs text-zinc-300 mb-1">
              Primary Accent Color
            </label>
            <div className="flex gap-2 items-center">
              <input
                id="set-pri-color"
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="h-9 w-12 rounded border border-white/10 bg-zinc-900"
              />
              <input
                type="text"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white font-mono-num"
              />
            </div>
          </div>
          <div>
            <label htmlFor="set-sec-color" className="block text-xs text-zinc-300 mb-1">
              Secondary Gradient Color
            </label>
            <div className="flex gap-2 items-center">
              <input
                id="set-sec-color"
                type="color"
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                className="h-9 w-12 rounded border border-white/10 bg-zinc-900"
              />
              <input
                type="text"
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white font-mono-num"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Homepage Hero & Announcement */}
      <section className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">Homepage Hero &amp; Banner</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-hero-title" className="block text-xs text-zinc-300 mb-1">
              Hero Headline
            </label>
            <input
              id="set-hero-title"
              type="text"
              required
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="set-hero-cta" className="block text-xs text-zinc-300 mb-1">
              Hero Button Label
            </label>
            <input
              id="set-hero-cta"
              type="text"
              required
              value={form.heroCtaText}
              onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-hero-sub" className="block text-xs text-zinc-300 mb-1">
            Hero Subtitle
          </label>
          <textarea
            id="set-hero-sub"
            rows={2}
            required
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-banner-url" className="block text-xs text-zinc-300 mb-1">
              Hero Banner Image URL
            </label>
            <div className="flex gap-2">
              <input
                id="set-banner-url"
                type="text"
                value={form.heroBannerUrl}
                onChange={(e) => setForm({ ...form, heroBannerUrl: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
              <label className="rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200 cursor-pointer flex items-center">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleUpload(e.target.files?.[0], 'heroBannerUrl')}
                />
              </label>
            </div>
          </div>
          <div>
            <label htmlFor="set-announce" className="block text-xs text-zinc-300 mb-1">
              Top Announcement Banner Text
            </label>
            <input
              id="set-announce"
              type="text"
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
      </section>

      {/* Payment Numbers & Contact */}
      <section className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Payment Numbers, Contact &amp; Footer
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-bkash" className="block text-xs text-zinc-300 mb-1">
              bKash Number
            </label>
            <input
              id="set-bkash"
              type="text"
              value={form.bkashNumber}
              onChange={(e) => setForm({ ...form, bkashNumber: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
            />
          </div>
          <div>
            <label htmlFor="set-nagad" className="block text-xs text-zinc-300 mb-1">
              Nagad Number
            </label>
            <input
              id="set-nagad"
              type="text"
              value={form.nagadNumber}
              onChange={(e) => setForm({ ...form, nagadNumber: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
            />
          </div>
          <div>
            <label htmlFor="set-rocket" className="block text-xs text-zinc-300 mb-1">
              Rocket Number
            </label>
            <input
              id="set-rocket"
              type="text"
              value={form.rocketNumber}
              onChange={(e) => setForm({ ...form, rocketNumber: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-c-email" className="block text-xs text-zinc-300 mb-1">
              Contact Email
            </label>
            <input
              id="set-c-email"
              type="email"
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="set-c-phone" className="block text-xs text-zinc-300 mb-1">
              Contact Phone / WhatsApp
            </label>
            <input
              id="set-c-phone"
              type="text"
              value={form.contactPhone || ''}
              onChange={(e) =>
                setForm({ ...form, contactPhone: e.target.value, contactWhatsapp: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
            />
          </div>
          <div>
            <label htmlFor="set-c-addr" className="block text-xs text-zinc-300 mb-1">
              Address
            </label>
            <input
              id="set-c-addr"
              type="text"
              value={form.contactAddress || ''}
              onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-fb" className="block text-xs text-zinc-300 mb-1">
              Facebook URL
            </label>
            <input
              id="set-fb"
              type="url"
              value={form.socialFacebook || ''}
              onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label htmlFor="set-disc" className="block text-xs text-zinc-300 mb-1">
              Discord Invite URL
            </label>
            <input
              id="set-disc"
              type="url"
              value={form.socialDiscord || ''}
              onChange={(e) => setForm({ ...form, socialDiscord: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label htmlFor="set-yt" className="block text-xs text-zinc-300 mb-1">
              YouTube URL
            </label>
            <input
              id="set-yt"
              type="url"
              value={form.socialYoutube || ''}
              onChange={(e) => setForm({ ...form, socialYoutube: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-footer" className="block text-xs text-zinc-300 mb-1">
            Footer Description
          </label>
          <input
            id="set-footer"
            type="text"
            value={form.footerText}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
          />
        </div>
      </section>

      {/* FAQ Editor */}
      <section className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-white">FAQ Editor</h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                faqs: [...form.faqs, { question: 'New Question', answer: 'Answer details...' }],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-3">
          {form.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-white/10 bg-zinc-950/50 p-3.5 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...form.faqs];
                    next[idx] = { ...faq, question: e.target.value };
                    setForm({ ...form, faqs: next });
                  }}
                  className="flex-1 rounded border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs text-white font-semibold"
                />
                <button
                  type="button"
                  aria-label={`Remove FAQ ${idx + 1}`}
                  onClick={() =>
                    setForm({ ...form, faqs: form.faqs.filter((_, i) => i !== idx) })
                  }
                  className="p-1.5 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...form.faqs];
                  next[idx] = { ...faq, answer: e.target.value };
                  setForm({ ...form, faqs: next });
                }}
                className="w-full rounded border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Maintenance Mode */}
      <section className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Maintenance Mode</h3>
            <p className="text-xs text-zinc-400">
              Temporarily display a maintenance notice to storefront visitors while admins keep full access.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.maintenanceMode}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
              className="rounded border-zinc-700 bg-zinc-900 text-amber-500"
            />
            <span>{form.maintenanceMode ? 'Maintenance ON' : 'Maintenance OFF'}</span>
          </label>
        </div>
        <input
          type="text"
          value={form.maintenanceMessage || ''}
          onChange={(e) => setForm({ ...form, maintenanceMessage: e.target.value })}
          placeholder="Message displayed to visitors during maintenance"
          className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
        />
      </section>
    </form>
  );
}
