import { MessageCircle, Phone, Send, X } from 'lucide-react';
import { useState } from 'react';
import { sanitizeUrl } from '../data/catalog';
import type { SiteSettings } from '../types';

interface FloatingSupportProps {
  siteSettings: SiteSettings;
  onOpenContact: () => void;
}

export function FloatingSupport({
  siteSettings,
  onOpenContact,
}: FloatingSupportProps) {
  const [open, setOpen] = useState(false);

  const tgUrl = sanitizeUrl(siteSettings.telegramSupportUrl);
  const waDigits = (siteSettings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const waLink = waDigits
    ? `https://wa.me/${waDigits.startsWith('88') ? waDigits : `88${waDigits}`}`
    : '';

  return (
    <>
      <div className="fixed bottom-[78px] left-1/2 -translate-x-1/2 w-full max-w-[440px] pointer-events-none z-30 flex justify-end pr-3.5">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98] text-white font-semibold text-[13.5px] px-4 py-2 rounded-[6px] shadow-[0_4px_12px_rgba(220,38,38,0.35)] transition-all cursor-pointer whitespace-nowrap"
          >
            সাহায্য লাগবে ?
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Help & Support"
            className="w-[46px] h-[46px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.96] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(220,38,38,0.4)] transition-all cursor-pointer shrink-0"
          >
            <Phone className="w-[20px] h-[20px] fill-white stroke-white" />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]">
          <div className="w-full max-w-[440px] bg-white rounded-t-[20px] p-5 pb-7 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-ui-serif text-[18px] font-bold text-[#061442]">
                  {siteSettings.brandFirst} {siteSettings.brandSecond} সাপোর্ট
                </h4>
                <p className="text-[13px] text-[#64748B]">
                  Help line: {siteSettings.helplineHours || '9AM-12PM'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] flex items-center justify-center cursor-pointer text-[#334155]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <a
                href={`tel:${siteSettings.helplinePhone}`}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] font-semibold text-[14.5px] hover:bg-[#FEE2E2] transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 fill-white" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span>সরাসরি কল করুন</span>
                  <span className="text-[13px] font-normal tabular-nums">
                    {siteSettings.helplinePhone}
                  </span>
                </div>
              </a>

              {tgUrl ? (
                <a
                  href={tgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] font-semibold text-[14.5px] hover:bg-[#DBEAFE] transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0F47C6] text-white flex items-center justify-center shrink-0">
                    <Send className="w-4 h-4 fill-white" />
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span>টেলিগ্রামে সাপোর্ট নিন</span>
                    <span className="text-[13px] font-normal">দ্রুত রিপ্লাই ও অর্ডার হেল্প</span>
                  </div>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenContact();
                  }}
                  className="w-full flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] font-semibold text-[14.5px] cursor-pointer text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0F47C6] text-white flex items-center justify-center shrink-0">
                    <Send className="w-4 h-4 fill-white" />
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span>টেলিগ্রামে সাপোর্ট নিন</span>
                    <span className="text-[13px] font-normal">দ্রুত রিপ্লাই ও অর্ডার হেল্প</span>
                  </div>
                </button>
              )}

              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-3.5 p-3.5 rounded-[12px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] font-semibold text-[14.5px] hover:bg-[#DCFCE7] transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span>WhatsApp লাইভ চ্যাট</span>
                    <span className="text-[13px] font-normal tabular-nums">
                      {siteSettings.whatsappNumber}
                    </span>
                  </div>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
