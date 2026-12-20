import { sanitizeUrl } from '../data/catalog';

interface BrandLogoProps {
  onClick?: () => void;
  compact?: boolean;
  logoUrl?: string;
  brandFirst?: string;
  brandSecond?: string;
}

export function BrandLogo({
  onClick,
  compact = false,
  logoUrl = '/assets/images/bd_topup_logo.png',
  brandFirst = 'BD',
  brandSecond = 'Top up',
}: BrandLogoProps) {
  const safeLogo = sanitizeUrl(logoUrl) || '/assets/images/bd_topup_logo.png';

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded-md"
      aria-label={`${brandFirst} ${brandSecond} Home`}
    >
      <img
        src={safeLogo}
        alt={`${brandFirst} ${brandSecond} logo`}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-[9px] object-cover shadow-[0_2px_6px_rgba(7,17,26,0.22)] ${
          compact ? 'w-[38px] h-[38px]' : 'w-[42px] h-[42px]'
        }`}
      />

      <span
        className={`font-brand font-extrabold uppercase tracking-[0.015em] leading-none whitespace-nowrap shrink-0 flex items-baseline gap-1.5 ${
          compact ? 'text-[23px]' : 'text-[27px]'
        }`}
      >
        <span className="text-[#06214D]">{brandFirst}</span>
        {brandSecond && <span className="text-[#F26522]">{brandSecond}</span>}
      </span>
    </button>
  );
}

export function WalletPayGraphic() {
  return (
    <div className="flex items-center justify-center gap-2">
      <svg width="46" height="44" viewBox="0 0 56 52" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
        <path d="M14 18L36 6L43 19L19 26L14 18Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M18 19L40 12L44 24L20 28L18 19Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="6" y="20" width="38" height="27" rx="5" fill="#F97316" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M6 25C6 22.2386 8.23858 20 11 20H39C41.7614 20 44 22.2386 44 25V27H6V25Z" fill="#FB923C" />
        <rect x="33" y="29" width="15" height="9" rx="3.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.4" />
        <circle cx="38.5" cy="33.5" r="2" fill="#1E293B" />
      </svg>
      <div className="flex flex-col items-start leading-none">
        <span className="font-brand font-extrabold text-[15px] tracking-tight text-[#06214D] whitespace-nowrap">
          BD <span className="text-[#F26522]">Top up</span>
        </span>
        <span className="text-[20px] font-bold text-[#0F172A] leading-tight -mt-0.5 whitespace-nowrap">
          ওয়ালেট
        </span>
      </div>
    </div>
  );
}
