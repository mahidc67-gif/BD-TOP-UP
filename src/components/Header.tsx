import { Wallet } from 'lucide-react';
import { sanitizeUrl } from '../data/catalog';
import type { SiteSettings, UserProfile } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  isLoggedIn: boolean;
  user: UserProfile | null;
  siteSettings: SiteSettings;
  onLogoClick: () => void;
  onLoginClick: () => void;
  onWalletClick: () => void;
  onAvatarClick: () => void;
}

export function Header({
  isLoggedIn,
  user,
  siteSettings,
  onLogoClick,
  onLoginClick,
  onWalletClick,
  onAvatarClick,
}: HeaderProps) {
  const balance = user?.balance ?? 0;
  const avatarSrc = sanitizeUrl(user?.photoURL || '');
  const initial = (user?.displayName || 'U').charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5ECF6] px-3.5 h-[62px] flex items-center justify-between gap-2 shadow-[0_1px_6px_rgba(15,71,198,0.06)]">
      <BrandLogo
        onClick={onLogoClick}
        compact={isLoggedIn}
        logoUrl={siteSettings.logoUrl}
        brandFirst={siteSettings.brandFirst}
        brandSecond={siteSettings.brandSecond}
      />

      {!isLoggedIn || !user ? (
        <button
          type="button"
          onClick={onLoginClick}
          className="bg-[#0F47C6] hover:bg-[#0D3CA8] active:scale-[0.98] text-white font-semibold text-[15px] px-5 py-2 rounded-[8px] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(15,71,198,0.22)]"
        >
          Login
        </button>
      ) : (
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onWalletClick}
            className="flex items-center gap-1.5 bg-[#0F47C6] hover:bg-[#0D3CA8] active:scale-[0.98] text-white font-semibold text-[14px] pl-3 pr-3.5 h-[38px] rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(15,71,198,0.26)] tabular-nums"
            aria-label="Wallet balance"
          >
            <Wallet className="w-4 h-4 stroke-[2.2]" />
            <span>{Number.isInteger(balance) ? balance : balance.toFixed(2)}৳</span>
          </button>

          <button
            type="button"
            onClick={onAvatarClick}
            className="w-[40px] h-[40px] rounded-full overflow-hidden border-2 border-[#E2E8F0] shrink-0 cursor-pointer hover:border-[#0F47C6] transition-colors bg-[#0F47C6] text-white font-bold text-[16px] flex items-center justify-center"
            aria-label="My Account"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initial}</span>
            )}
          </button>
        </div>
      )}
    </header>
  );
}
