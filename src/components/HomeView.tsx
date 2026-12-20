import { ArrowRight, Send, ShoppingBag, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sanitizeUrl } from '../data/catalog';
import type { Product, PublicOrderItem, SiteSettings } from '../types';

interface HomeViewProps {
  siteSettings: SiteSettings;
  products: Product[];
  latestOrders: PublicOrderItem[];
  noticeDismissed: boolean;
  onDismissNotice: () => void;
  onSelectProduct: (product: Product) => void;
  onSupportClick: () => void;
  onDownloadAppClick: () => void;
}

export function HomeView({
  siteSettings,
  products,
  latestOrders,
  noticeDismissed,
  onDismissNotice,
  onSelectProduct,
  onSupportClick,
  onDownloadAppClick,
}: HomeViewProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const banners =
    siteSettings.heroBanners.length > 0
      ? siteSettings.heroBanners
      : [
          {
            id: 'default-banner',
            image: '/assets/images/hero_banner.png',
            title: 'দেশের সেরা দামে টপআপ করুন যত খুশি তত',
            linkProductId: products[1]?.id || products[0]?.id || '',
          },
        ];

  useEffect(() => {
    if (banners.length <= 1) {
      setActiveSlide(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const currentBanner = banners[activeSlide % banners.length];
  const tgSupportUrl = sanitizeUrl(siteSettings.telegramSupportUrl);
  const tgGroupUrl = sanitizeUrl(siteSettings.telegramGroupUrl);
  const appUrl = sanitizeUrl(siteSettings.appDownloadUrl);

  const visibleProducts = products.filter((p) => p.active !== false);

  return (
    <div className="bg-[#F4F7FC] pb-6">
      {/* 1. Notice Banner */}
      {siteSettings.noticeEnabled && !noticeDismissed && (
        <div className="px-2.5 pt-2.5">
          <div className="bg-[#124BC7] text-white rounded-[2px] px-3.5 py-2.5 relative shadow-[0_2px_8px_rgba(15,71,198,0.18)]">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-bold text-[19px] leading-tight tracking-tight">
                {siteSettings.noticeTitle || 'Notice:'}
              </h2>
              <button
                type="button"
                onClick={onDismissNotice}
                aria-label="Close notice"
                className="w-[24px] h-[24px] rounded-full border-[1.8px] border-white/95 flex items-center justify-center shrink-0 hover:bg-white/15 transition-colors cursor-pointer mt-0.5"
              >
                <X className="w-[14px] h-[14px] stroke-[2.8]" />
              </button>
            </div>
            <p className="text-[13.5px] leading-[1.48] mt-1 font-medium pr-2 text-white/95">
              {siteSettings.noticeText}
            </p>
          </div>
        </div>
      )}

      {/* 2. Hero Banner Carousel */}
      <div className="px-2.5 pt-2.5">
        <div className="relative overflow-hidden rounded-[6px] bg-[#04183A] shadow-[0_4px_14px_rgba(4,24,58,0.18)] aspect-[668/301]">
          <button
            type="button"
            onClick={() => {
              const target = visibleProducts.find(
                (p) => p.id === currentBanner.linkProductId
              );
              if (target) {
                onSelectProduct(target);
              } else {
                onSupportClick();
              }
            }}
            className="w-full h-full block cursor-pointer relative"
            aria-label={currentBanner.title || 'BD Top up Banner'}
          >
            <img
              src={sanitizeUrl(currentBanner.image) || '/assets/images/hero_banner.png'}
              alt={currentBanner.title || 'BD Top up'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
        </div>

        {/* Pagination indicator */}
        {banners.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-3">
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Banner slide ${idx + 1}`}
                className={`h-[4px] rounded-[2px] transition-all cursor-pointer ${
                  activeSlide % banners.length === idx
                    ? 'w-[18px] bg-[#0F172A]'
                    : 'w-[14px] bg-[#94A3B8]/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 3. Quick Action Buttons */}
      <div className="px-2.5 mt-4 flex items-center gap-2.5">
        {tgSupportUrl ? (
          <a
            href={tgSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-[152px] bg-gradient-to-b from-[#3B6CE6] to-[#1D4ED8] hover:from-[#2F5ED6] hover:to-[#1844BD] active:scale-[0.98] text-white rounded-[8px] px-2.5 py-2 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(29,78,216,0.28)] transition-all"
          >
            <div className="w-[30px] h-[30px] rounded-full bg-white text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Send className="w-[15px] h-[15px] fill-[#1D4ED8] -translate-x-[0.5px] translate-y-[0.5px]" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[9.5px] font-medium tracking-wider uppercase text-white/85">
                SUPPORT
              </span>
              <span className="text-[13px] font-bold text-white whitespace-nowrap">
                Telegram
              </span>
            </div>
          </a>
        ) : (
          <button
            type="button"
            onClick={onSupportClick}
            className="w-[152px] bg-gradient-to-b from-[#3B6CE6] to-[#1D4ED8] text-white rounded-[8px] px-2.5 py-2 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(29,78,216,0.28)] cursor-pointer"
          >
            <div className="w-[30px] h-[30px] rounded-full bg-white text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Send className="w-[15px] h-[15px] fill-[#1D4ED8]" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[9.5px] font-medium tracking-wider uppercase text-white/85">
                SUPPORT
              </span>
              <span className="text-[13px] font-bold text-white whitespace-nowrap">
                Telegram
              </span>
            </div>
          </button>
        )}

        {tgGroupUrl ? (
          <a
            href={tgGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-[152px] bg-gradient-to-b from-[#3B6CE6] to-[#1D4ED8] hover:from-[#2F5ED6] hover:to-[#1844BD] active:scale-[0.98] text-white rounded-[8px] px-2.5 py-2 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(29,78,216,0.28)] transition-all"
          >
            <div className="w-[30px] h-[30px] rounded-full bg-white text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Users className="w-[15px] h-[15px] fill-[#1D4ED8]" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[9.5px] font-medium tracking-wider uppercase text-white/85">
                GROUP
              </span>
              <span className="text-[13px] font-bold text-white whitespace-nowrap">
                Join Group
              </span>
            </div>
          </a>
        ) : (
          <button
            type="button"
            onClick={onSupportClick}
            className="w-[152px] bg-gradient-to-b from-[#3B6CE6] to-[#1D4ED8] text-white rounded-[8px] px-2.5 py-2 flex items-center gap-2.5 shadow-[0_2px_8px_rgba(29,78,216,0.28)] cursor-pointer"
          >
            <div className="w-[30px] h-[30px] rounded-full bg-white text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Users className="w-[15px] h-[15px] fill-[#1D4ED8]" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[9.5px] font-medium tracking-wider uppercase text-white/85">
                GROUP
              </span>
              <span className="text-[13px] font-bold text-white whitespace-nowrap">
                Join Group
              </span>
            </div>
          </button>
        )}
      </div>

      {/* 4. GAMES TOPUP Section */}
      <section className="px-3.5 mt-7">
        <h2 className="font-ui-serif text-[23px] font-bold uppercase tracking-[0.02em] text-[#0E2447] text-center mb-4">
          GAMES TOPUP
        </h2>

        <div className="grid grid-cols-3 gap-x-3 gap-y-4">
          {visibleProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="group bg-white rounded-[12px] overflow-hidden border border-[#C7D2FE] shadow-[0_2px_10px_rgba(15,71,198,0.08)] hover:border-[#0F47C6] hover:shadow-[0_4px_14px_rgba(15,71,198,0.16)] active:scale-[0.97] transition-all flex flex-col cursor-pointer text-center"
            >
              <div className="w-full aspect-square bg-[#061D49] overflow-hidden">
                <img
                  src={sanitizeUrl(product.image) || '/assets/images/prod_uid_topup.png'}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </div>
              <div className="flex-1 bg-white px-1.5 py-2.5 flex items-center justify-center min-h-[48px]">
                <span className="text-[12.5px] font-bold text-[#0F172A] leading-[1.25] tracking-tight">
                  {product.title}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Live Latest Orders Feed (Zero Fake Data) */}
      <section className="px-2.5 mt-8">
        <div className="bg-white/70 border border-[#DCE5F4] rounded-[14px] px-3.5 py-5">
          <div className="text-center mb-4">
            <h2 className="text-[22px] font-extrabold text-[#0F172A] leading-tight">
              Latest Orders
            </h2>
            <p className="text-[14px] text-[#475569] mt-1 font-medium">
              সবচেয়ে সাম্প্রতিক{' '}
              <span className="text-[#0F47C6] font-bold">১০টি অর্ডার</span> এক নজরে
            </p>
          </div>

          {latestOrders.length === 0 ? (
            <div className="bg-white rounded-[12px] px-4 py-8 border border-[#EEF2F8] text-center">
              <ShoppingBag className="w-9 h-9 text-[#CBD5E1] mx-auto mb-2" />
              <p className="text-[14.5px] font-semibold text-[#334155]">
                এখনো কোনো রিয়েল অর্ডার হয়নি
              </p>
              <p className="text-[12.5px] text-[#64748B] mt-1">
                নতুন অর্ডার করা হলে তা সাথে সাথে এখানে দেখানো হবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {latestOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-[12px] px-3.5 py-3.5 border border-[#EEF2F8] shadow-[0_3px_12px_rgba(15,23,42,0.06)] flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-white font-semibold text-[21px] shrink-0"
                      style={{ backgroundColor: order.bgColor || '#0F47C6' }}
                    >
                      {order.initial || 'U'}
                    </div>

                    <div className="min-w-0">
                      <p className="font-ui-serif text-[15px] font-bold text-[#0F172A] leading-snug truncate">
                        {order.customerName}
                      </p>
                      <p className="text-[13.5px] text-[#64748B] leading-snug mt-0.5 tabular-nums truncate">
                        {order.packageLabel} - ৳{order.price}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-semibold text-[12px] px-3 py-1 rounded-full shrink-0 whitespace-nowrap ${
                      order.status === 'Completed'
                        ? 'bg-[#1FC45A] text-white'
                        : order.status === 'Cancelled'
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : 'bg-[#DBEAFE] text-[#1D4ED8]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. App & Channel Promo Row */}
      <section className="px-3 mt-6 mb-2">
        <div className="grid grid-cols-2 gap-3">
          {appUrl ? (
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-[10px] border-[1.5px] border-[#94A3B8] hover:border-[#0F47C6] px-2.5 py-2.5 flex items-center gap-2 shadow-[0_2px_8px_rgba(15,23,42,0.06)] active:scale-[0.98] transition-all text-left"
            >
              <PlayStoreIcon />
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10.5px] font-extrabold text-[#0F172A] leading-tight whitespace-nowrap">
                  Download Our Mobile App
                </p>
                <p className="text-[13.5px] font-extrabold text-[#0E2447] flex items-center justify-center gap-0.5 mt-0.5">
                  <span>Click Here</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.8]" />
                </p>
              </div>
            </a>
          ) : (
            <button
              type="button"
              onClick={onDownloadAppClick}
              className="bg-white rounded-[10px] border-[1.5px] border-[#94A3B8] hover:border-[#0F47C6] px-2.5 py-2.5 flex items-center gap-2 shadow-[0_2px_8px_rgba(15,23,42,0.06)] active:scale-[0.98] transition-all cursor-pointer text-left"
            >
              <PlayStoreIcon />
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10.5px] font-extrabold text-[#0F172A] leading-tight whitespace-nowrap">
                  Download Our Mobile App
                </p>
                <p className="text-[13.5px] font-extrabold text-[#0E2447] flex items-center justify-center gap-0.5 mt-0.5">
                  <span>Click Here</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.8]" />
                </p>
              </div>
            </button>
          )}

          {tgGroupUrl ? (
            <a
              href={tgGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-[10px] border-[1.5px] border-[#94A3B8] hover:border-[#0284C7] px-2.5 py-2.5 flex items-center gap-2 shadow-[0_2px_8px_rgba(15,23,42,0.06)] active:scale-[0.98] transition-all text-left"
            >
              <div className="w-[34px] h-[34px] rounded-full bg-[#2AABEE] text-white flex items-center justify-center shrink-0">
                <Send className="w-[17px] h-[17px] fill-white -translate-x-[1px] translate-y-[0.5px]" />
              </div>
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10px] font-extrabold text-[#0F172A] leading-tight whitespace-nowrap">
                  Giveway &amp; Offer Update
                </p>
                <p className="text-[13.5px] font-extrabold text-[#2AABEE] mt-0.5 whitespace-nowrap">
                  Join Telegram
                </p>
              </div>
            </a>
          ) : (
            <button
              type="button"
              onClick={onSupportClick}
              className="bg-white rounded-[10px] border-[1.5px] border-[#94A3B8] hover:border-[#0284C7] px-2.5 py-2.5 flex items-center gap-2 shadow-[0_2px_8px_rgba(15,23,42,0.06)] active:scale-[0.98] transition-all cursor-pointer text-left"
            >
              <div className="w-[34px] h-[34px] rounded-full bg-[#2AABEE] text-white flex items-center justify-center shrink-0">
                <Send className="w-[17px] h-[17px] fill-white -translate-x-[1px] translate-y-[0.5px]" />
              </div>
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10px] font-extrabold text-[#0F172A] leading-tight whitespace-nowrap">
                  Giveway &amp; Offer Update
                </p>
                <p className="text-[13.5px] font-extrabold text-[#2AABEE] mt-0.5 whitespace-nowrap">
                  Join Telegram
                </p>
              </div>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function PlayStoreIcon() {
  return (
    <div className="flex flex-col items-center shrink-0">
      <svg width="26" height="28" viewBox="0 0 28 32" fill="none">
        <path d="M1.2 0.8C0.8 1.2 0.5 1.9 0.5 2.8V29.2C0.5 30.1 0.8 30.8 1.2 31.2L1.4 31.4L16.3 16.5V16.1V15.7L1.4 0.6L1.2 0.8Z" fill="#32BBFF" />
        <path d="M21.2 21.4L16.3 16.5V16.1V15.7L21.2 10.8L21.4 10.9L27.2 14.2C28.8 15.1 28.8 16.7 27.2 17.6L21.4 20.9L21.2 21.4Z" fill="#FFBC00" />
        <path d="M21.4 20.9L16.3 15.8L1.2 30.9C1.8 31.5 2.7 31.6 3.7 31L21.4 20.9Z" fill="#F44336" />
        <path d="M21.4 10.9L3.7 0.8C2.7 0.2 1.8 0.3 1.2 0.9L16.3 16L21.4 10.9Z" fill="#00E676" />
      </svg>
      <span className="text-[7px] text-[#64748B] font-medium mt-0.5 leading-none">
        Google Play
      </span>
    </div>
  );
}
