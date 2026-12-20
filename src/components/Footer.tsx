import { Mail, Send } from 'lucide-react';
import { sanitizeUrl } from '../data/catalog';
import type { SiteSettings } from '../types';

interface FooterProps {
  siteSettings: SiteSettings;
  onContactClick: () => void;
  showCopyright?: boolean;
  isLoggedIn?: boolean;
}

export function Footer({
  siteSettings,
  onContactClick,
  showCopyright = true,
  isLoggedIn = false,
}: FooterProps) {
  const fb = sanitizeUrl(siteSettings.facebookUrl);
  const ig = sanitizeUrl(siteSettings.instagramUrl);
  const yt = sanitizeUrl(siteSettings.youtubeUrl);
  const tg = sanitizeUrl(siteSettings.telegramSupportUrl);

  return (
    <footer
      className={`bg-[#061442] text-white px-5 pt-9 ${
        isLoggedIn ? 'pb-28' : 'pb-24'
      }`}
    >
      <h3 className="font-ui-serif text-[19px] font-bold tracking-[0.04em] uppercase text-white mb-5">
        STAY CONNECTED
      </h3>

      <div className="flex items-center gap-3.5 mb-9">
        <a
          href={fb || '#contact'}
          target={fb ? '_blank' : undefined}
          rel={fb ? 'noopener noreferrer' : undefined}
          onClick={fb ? undefined : (e) => { e.preventDefault(); onContactClick(); }}
          aria-label="Facebook"
          className="w-[46px] h-[46px] rounded-[11px] border border-white/35 bg-white/[0.03] hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </a>

        <a
          href={ig || '#contact'}
          target={ig ? '_blank' : undefined}
          rel={ig ? 'noopener noreferrer' : undefined}
          onClick={ig ? undefined : (e) => { e.preventDefault(); onContactClick(); }}
          aria-label="Instagram"
          className="w-[46px] h-[46px] rounded-[11px] border border-white/35 bg-white/[0.03] hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>

        <a
          href={yt || '#contact'}
          target={yt ? '_blank' : undefined}
          rel={yt ? 'noopener noreferrer' : undefined}
          onClick={yt ? undefined : (e) => { e.preventDefault(); onContactClick(); }}
          aria-label="YouTube"
          className="w-[46px] h-[46px] rounded-[11px] border border-white/35 bg-white/[0.03] hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="none" />
          </svg>
        </a>

        <a
          href={siteSettings.supportEmail ? `mailto:${siteSettings.supportEmail}` : '#contact'}
          aria-label="Email"
          className="w-[46px] h-[46px] rounded-[11px] border border-white/35 bg-white/[0.03] hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <Mail className="w-[20px] h-[20px] stroke-[1.9]" />
        </a>
      </div>

      <h3 className="font-ui-serif text-[19px] font-bold tracking-[0.04em] uppercase text-white mb-4">
        SUPPORT CENTER
      </h3>

      {tg ? (
        <a
          href={tg}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full rounded-[10px] border border-white/40 bg-white/[0.02] hover:bg-white/[0.07] transition-colors px-4 py-3.5 flex items-center gap-3.5 text-left"
        >
          <div className="w-[38px] h-[38px] rounded-full bg-white text-[#061442] flex items-center justify-center shrink-0">
            <Send className="w-[18px] h-[18px] fill-[#061442] -translate-x-[1px] translate-y-[0.5px]" />
          </div>
          <div className="h-[38px] w-[1.5px] bg-white/75 shrink-0" />
          <div className="flex flex-col leading-snug">
            <span className="text-[13.5px] font-semibold text-white">
              Help line [{siteSettings.helplineHours || '9AM-12PM'}]
            </span>
            <span className="text-[14.5px] font-normal text-white/80">
              টেলিগ্রামে সাপোর্ট
            </span>
          </div>
        </a>
      ) : (
        <button
          type="button"
          onClick={onContactClick}
          className="w-full rounded-[10px] border border-white/40 bg-white/[0.02] hover:bg-white/[0.07] transition-colors px-4 py-3.5 flex items-center gap-3.5 text-left cursor-pointer"
        >
          <div className="w-[38px] h-[38px] rounded-full bg-white text-[#061442] flex items-center justify-center shrink-0">
            <Send className="w-[18px] h-[18px] fill-[#061442] -translate-x-[1px] translate-y-[0.5px]" />
          </div>
          <div className="h-[38px] w-[1.5px] bg-white/75 shrink-0" />
          <div className="flex flex-col leading-snug">
            <span className="text-[13.5px] font-semibold text-white">
              Help line [{siteSettings.helplineHours || '9AM-12PM'}]
            </span>
            <span className="text-[14.5px] font-normal text-white/80">
              টেলিগ্রামে সাপোর্ট
            </span>
          </div>
        </button>
      )}

      {showCopyright && (
        <div className="mt-8 pt-4 border-t border-white/10 text-center text-[12.5px] text-white/85 leading-relaxed">
          <p>{siteSettings.copyrightText}</p>
        </div>
      )}
    </footer>
  );
}
