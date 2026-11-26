import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';

export function ContactPage() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-white">Contact Support</h1>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Need help verifying a bKash, Nagad, or Rocket transaction or checking your Roblox Gamepass delivery? Reach our Bangladesh support desk below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Official Channels</h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
              <div>
                <div className="text-zinc-400 text-xs">Email Support</div>
                <div className="text-white font-medium">{settings.contactEmail || 'support@robuxbd.store'}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
              <div>
                <div className="text-zinc-400 text-xs">Phone</div>
                <div className="font-mono-num text-white font-medium">
                  {settings.contactPhone || '+880 1700-000000'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageSquare className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
              <div>
                <div className="text-zinc-400 text-xs">WhatsApp Helpdesk</div>
                <div className="font-mono-num text-white font-medium">
                  {settings.contactWhatsapp || '+880 1700-000000'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
              <div>
                <div className="text-zinc-400 text-xs">Location</div>
                <div className="text-white font-medium">
                  {settings.contactAddress || 'Dhaka, Bangladesh'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Official Payment Numbers</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Always confirm you are sending money only to these numbers configured in our live store settings:
          </p>
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-white/10 bg-zinc-900/70 p-3 flex justify-between items-center gap-3">
              <span className="font-semibold text-pink-400">bKash</span>
              <span className="font-mono-num text-white">{settings.bkashNumber}</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-zinc-900/70 p-3 flex justify-between items-center gap-3">
              <span className="font-semibold text-orange-400">Nagad</span>
              <span className="font-mono-num text-white">{settings.nagadNumber}</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-zinc-900/70 p-3 flex justify-between items-center gap-3">
              <span className="font-semibold text-violet-400">Rocket</span>
              <span className="font-mono-num text-white">{settings.rocketNumber}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
