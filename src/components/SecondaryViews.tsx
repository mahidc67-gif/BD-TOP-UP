import {
  Bookmark,
  Check,
  Copy,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  PlayCircle,
  Send,
  Shield,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import {
  formatRelativeTime,
  sanitizeUrl,
  TUTORIAL_ITEMS,
} from '../data/catalog';
import type {
  CodeVoucher,
  DepositRequest,
  SiteSettings,
  UserOrder,
  UserProfile,
} from '../types';

export function MyOrdersView({ orders }: { orders: UserOrder[] }) {
  return (
    <div className="bg-[#F4F7FC] px-3 pt-4 pb-8 min-h-[540px] space-y-3">
      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] px-4 py-3.5">
        <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A]">
          My Orders
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          আপনার সকল রিয়েল টপআপ ও ভাউচার অর্ডারের লাইভ স্ট্যাটাস
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[10px] border border-[#DCE5F4] px-5 py-12 text-center">
          <Bookmark className="w-10 h-10 text-[#CBD5E1] mx-auto mb-2.5" />
          <p className="font-semibold text-[#334155]">কোনো অর্ডার পাওয়া যায়নি</p>
          <p className="text-[13px] text-[#64748B] mt-1">
            হোম পেজ থেকে আপনার পছন্দের প্যাকেজ অর্ডার করুন।
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_8px_rgba(15,23,42,0.04)] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-ui-serif text-[15.5px] font-bold text-[#0F172A]">
                    {order.productTitle} — {order.packageLabel}
                  </p>
                  <p className="text-[12.5px] text-[#64748B] mt-0.5 tabular-nums">
                    Order ID: {order.orderNumber} · {formatRelativeTime(order.createdAtMs)}
                  </p>
                </div>
                <span
                  className={`text-[11.5px] font-semibold px-3 py-1 rounded-full shrink-0 ${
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

              <div className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#475569]">
                <span className="tabular-nums truncate">
                  UID/Info: {order.playerUid}
                </span>
                <span className="font-bold text-[#0F47C6] tabular-nums">
                  {order.paymentMethod} · ৳{order.price}
                </span>
              </div>
              {order.trxId && (
                <p className="text-[12px] text-[#64748B] mt-1 tabular-nums">
                  TrxID: {order.trxId}
                </p>
              )}
              {order.status === 'Cancelled' && order.cancelReason && (
                <p className="mt-2 text-[12.5px] font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] px-2.5 py-1.5">
                  Cancel Reason: {order.cancelReason}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyCodesView({
  codes,
  onToggleUsed,
}: {
  codes: CodeVoucher[];
  onToggleUsed: (item: CodeVoucher) => void;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="bg-[#F4F7FC] px-3 pt-4 pb-8 min-h-[540px] space-y-3">
      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] px-4 py-3.5">
        <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A]">
          My Codes
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          অ্যাডমিন কর্তৃক ডেলিভারি করা Unipin ও গেম ভাউচার কোডসমূহ
        </p>
      </div>

      {codes.length === 0 ? (
        <div className="bg-white rounded-[10px] border border-[#DCE5F4] px-5 py-12 text-center">
          <KeyRound className="w-10 h-10 text-[#CBD5E1] mx-auto mb-2.5" />
          <p className="font-semibold text-[#334155]">এখনো কোনো ভাউচার কোড নেই</p>
          <p className="text-[13px] text-[#64748B] mt-1">
            Unipin অর্ডার সম্পন্ন হলে কোড এখানে যুক্ত হবে।
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {codes.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_8px_rgba(15,23,42,0.04)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div>
                  <p className="font-ui-serif text-[15px] font-bold text-[#0F172A]">
                    {item.productTitle} · {item.packageLabel}
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    {formatRelativeTime(item.createdAtMs)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleUsed(item)}
                  className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full cursor-pointer ${
                    item.used
                      ? 'bg-[#E2E8F0] text-[#475569]'
                      : 'bg-[#DCFCE7] text-[#15803D]'
                  }`}
                >
                  {item.used ? 'Used' : 'Ready'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] px-3 py-2.5">
                <span className="font-mono text-[13.5px] font-bold text-[#061442] tracking-wide truncate">
                  {item.code}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy(item.id, item.code)}
                  className="inline-flex items-center gap-1 bg-[#0F47C6] text-white text-[12.5px] font-semibold px-3 py-1.5 rounded-[6px] cursor-pointer shrink-0 hover:bg-[#0D3CA8]"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyAccountView({
  user,
  isAdmin,
  emailVerified = true,
  ordersCount,
  deposits,
  onAddMoney,
  onViewOrders,
  onOpenAdmin,
  onResendVerification,
  onCheckVerification,
  onLogout,
}: {
  user: UserProfile;
  isAdmin: boolean;
  emailVerified?: boolean;
  ordersCount: number;
  deposits: DepositRequest[];
  onAddMoney: () => void;
  onViewOrders: () => void;
  onOpenAdmin: () => void;
  onResendVerification?: () => void;
  onCheckVerification?: () => void;
  onLogout: () => void;
}) {
  const avatar = sanitizeUrl(user.photoURL);
  const initial = (user.displayName || 'U').charAt(0).toUpperCase();

  return (
    <div className="bg-[#F4F7FC] px-3 pt-4 pb-8 min-h-[540px] space-y-3.5">
      <div className="bg-white rounded-[12px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] p-4 flex items-center gap-3.5">
        {avatar ? (
          <img
            src={avatar}
            alt={user.displayName}
            referrerPolicy="no-referrer"
            className="w-[64px] h-[64px] rounded-full object-cover border-2 border-[#0F47C6] shrink-0"
          />
        ) : (
          <div className="w-[64px] h-[64px] rounded-full bg-[#0F47C6] text-white font-bold text-[26px] flex items-center justify-center shrink-0">
            {initial}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-ui-serif text-[19px] font-bold text-[#0F172A] truncate">
            {user.displayName}
          </h1>
          <p className="text-[13px] text-[#64748B] truncate">{user.email}</p>
          {emailVerified ? (
            <p className="text-[12px] text-[#0F47C6] font-semibold mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Member</span>
            </p>
          ) : (
            <p className="text-[12px] text-[#B45309] font-semibold mt-0.5">
              Email Verification Pending
            </p>
          )}
        </div>
      </div>

      {!emailVerified && (
        <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-[10px] p-3.5 space-y-2.5">
          <p className="text-[13px] font-medium text-[#92400E] leading-relaxed">
            অর্ডার ও Add Money চালু করতে আপনার Gmail (Inbox বা Spam) খুলে ভেরিফিকেশন লিংকে ক্লিক করুন।
          </p>
          <div className="flex items-center gap-2">
            {onCheckVerification && (
              <button
                type="button"
                onClick={onCheckVerification}
                className="flex-1 bg-[#0F47C6] text-white text-[12.5px] font-semibold py-2 rounded-[7px] cursor-pointer"
              >
                ভেরিফাই করেছি, চেক করুন
              </button>
            )}
            {onResendVerification && (
              <button
                type="button"
                onClick={onResendVerification}
                className="px-3 bg-white border border-[#F59E0B] text-[#92400E] text-[12.5px] font-semibold py-2 rounded-[7px] cursor-pointer"
              >
                আবার পাঠান
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 text-center shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <p className="text-[12.5px] text-[#64748B] font-medium">Wallet Balance</p>
          <p className="text-[22px] font-extrabold text-[#0F47C6] mt-0.5 tabular-nums">
            ৳{user.balance.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 text-center shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <p className="text-[12.5px] text-[#64748B] font-medium">Total Orders</p>
          <p className="text-[22px] font-extrabold text-[#061442] mt-0.5 tabular-nums">
            {ordersCount}
          </p>
        </div>
      </div>

      {/* ADMIN PANEL BUTTON — STRICTLY VISIBLE ONLY TO VERIFIED OWNER GMAIL */}
      {isAdmin && (
        <button
          type="button"
          onClick={onOpenAdmin}
          className="w-full bg-[#061442] hover:bg-[#0B226B] text-white rounded-[10px] px-4 py-3.5 flex items-center justify-between shadow-[0_4px_14px_rgba(6,20,66,0.22)] cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#60A5FA]" />
            <div className="text-left leading-tight">
              <span className="font-bold text-[15px] block">Admin Panel</span>
              <span className="text-[11.5px] text-white/75">
                Orders, Products, Prices, Banners &amp; Settings
              </span>
            </div>
          </div>
          <span className="font-bold text-white/90">→</span>
        </button>
      )}

      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] divide-y divide-[#F1F5F9] overflow-hidden">
        <button
          type="button"
          onClick={onAddMoney}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F8FAFC] cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <Wallet className="w-5 h-5 text-[#0F47C6]" />
            <span className="font-semibold text-[15px] text-[#0F172A]">
              Add Money (bKash / Nagad)
            </span>
          </div>
          <span className="text-[#94A3B8] font-bold">→</span>
        </button>

        <button
          type="button"
          onClick={onViewOrders}
          className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F8FAFC] cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <Bookmark className="w-5 h-5 text-[#16A34A]" />
            <span className="font-semibold text-[15px] text-[#0F172A]">
              Order History
            </span>
          </div>
          <span className="text-[#94A3B8] font-bold">→</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[#FEF2F2] cursor-pointer text-left text-[#DC2626]"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-semibold text-[15px]">Logout</span>
        </button>
      </div>

      {deposits.length > 0 && (
        <div className="bg-white rounded-[10px] border border-[#DCE5F4] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0]">
            <h2 className="font-ui-serif text-[16px] font-bold text-[#0F172A]">
              Deposit History
            </h2>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {deposits.map((d) => (
              <div key={d.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-bold text-[#0F172A] tabular-nums">
                    {d.gateway === 'bkash' ? 'bKash' : 'Nagad'} · ৳{d.amount}
                  </p>
                  <p className="text-[12px] text-[#64748B] tabular-nums">
                    {d.trxId} · {formatRelativeTime(d.createdAtMs)}
                  </p>
                </div>
                <span
                  className={`text-[11.5px] font-semibold px-2.5 py-1 rounded-full ${
                    d.status === 'Approved'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : d.status === 'Rejected'
                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                      : 'bg-[#DBEAFE] text-[#1D4ED8]'
                  }`}
                >
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TutorialView() {
  return (
    <div className="bg-[#F4F7FC] px-3 pt-4 pb-8 min-h-[540px] space-y-3.5">
      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] px-4 py-3.5">
        <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A]">
          Tutorial
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          BD Top up এ কিভাবে অর্ডার ও Add Money করবেন তার সম্পূর্ণ গাইড
        </p>
      </div>

      {TUTORIAL_ITEMS.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_8px_rgba(15,23,42,0.04)] overflow-hidden"
        >
          <div className="bg-[#061442] text-white px-4 py-3 flex items-center gap-3">
            <PlayCircle className="w-7 h-7 text-[#60A5FA] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-[14.5px] font-bold leading-snug">{item.title}</h2>
              <p className="text-[11.5px] text-white/75 tabular-nums">
                গাইড · {item.duration}
              </p>
            </div>
          </div>
          <ol className="px-4 py-3.5 space-y-2 text-[14px] text-[#334155]">
            {item.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#0F47C6] font-bold text-[12px] flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

export function ContactView({ siteSettings }: { siteSettings: SiteSettings }) {
  const tgUrl = sanitizeUrl(siteSettings.telegramSupportUrl);
  const waDigits = (siteSettings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const waLink = waDigits
    ? `https://wa.me/${waDigits.startsWith('88') ? waDigits : `88${waDigits}`}`
    : '';

  return (
    <div className="bg-[#F4F7FC] px-3 pt-4 pb-8 min-h-[540px] space-y-3.5">
      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] px-4 py-3.5">
        <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A]">
          Contact Us
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          যেকোনো অর্ডার বা পেমেন্ট সহায়তার জন্য যোগাযোগ করুন ({siteSettings.helplineHours})
        </p>
      </div>

      <div className="space-y-2.5">
        <a
          href={`tel:${siteSettings.helplinePhone}`}
          className="bg-white rounded-[10px] border border-[#DCE5F4] p-4 flex items-center gap-3.5 hover:border-[#0F47C6] transition-colors"
        >
          <div className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-[15px] text-[#0F172A]">Helpline Phone</p>
            <p className="text-[14px] text-[#64748B] tabular-nums">
              {siteSettings.helplinePhone}
            </p>
          </div>
        </a>

        <a
          href={tgUrl || '#'}
          target={tgUrl ? '_blank' : undefined}
          rel={tgUrl ? 'noopener noreferrer' : undefined}
          className="bg-white rounded-[10px] border border-[#DCE5F4] p-4 flex items-center gap-3.5 hover:border-[#0284C7] transition-colors"
        >
          <div className="w-11 h-11 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
            <Send className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[15px] text-[#0F172A]">Telegram Support</p>
            <p className="text-[14px] text-[#64748B] truncate">
              {siteSettings.telegramSupportUrl || 'Telegram'}
            </p>
          </div>
        </a>

        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-[10px] border border-[#DCE5F4] p-4 flex items-center gap-3.5 hover:border-[#16A34A] transition-colors"
          >
            <div className="w-11 h-11 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-[15px] text-[#0F172A]">WhatsApp Support</p>
              <p className="text-[14px] text-[#64748B] tabular-nums">
                {siteSettings.whatsappNumber}
              </p>
            </div>
          </a>
        )}

        <a
          href={siteSettings.supportEmail ? `mailto:${siteSettings.supportEmail}` : '#'}
          className="bg-white rounded-[10px] border border-[#DCE5F4] p-4 flex items-center gap-3.5 hover:border-[#4F46E5] transition-colors"
        >
          <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[15px] text-[#0F172A]">Email</p>
            <p className="text-[14px] text-[#64748B] truncate">
              {siteSettings.supportEmail}
            </p>
          </div>
        </a>
      </div>
    </div>
  );
}
