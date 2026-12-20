import {
  Bookmark,
  Compass,
  Home,
  LayoutGrid,
  PlaySquare,
  Search,
  UserCircle2,
  Wallet,
} from 'lucide-react';
import type { ViewRoute } from '../types';

interface BottomNavProps {
  isLoggedIn: boolean;
  currentView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
  onTopUpClick: () => void;
}

export function BottomNav({
  isLoggedIn,
  currentView,
  onNavigate,
  onTopUpClick,
}: BottomNavProps) {
  if (!isLoggedIn) {
    const publicItems: {
      id: string;
      label: string;
      active: boolean;
      onClick: () => void;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'home',
        label: 'Home',
        active: currentView === 'home',
        onClick: () => onNavigate('home'),
        icon: <Home className="w-[22px] h-[22px] stroke-[1.75]" />,
      },
      {
        id: 'tutorial',
        label: 'Tutorial',
        active: currentView === 'tutorial',
        onClick: () => onNavigate('tutorial'),
        icon: <PlaySquare className="w-[22px] h-[22px] stroke-[1.75]" />,
      },
      {
        id: 'topup',
        label: 'TopUp',
        active: currentView === 'product',
        onClick: onTopUpClick,
        icon: <Compass className="w-[22px] h-[22px] stroke-[1.75]" />,
      },
      {
        id: 'contact',
        label: 'Contact Us',
        active: currentView === 'contact',
        onClick: () => onNavigate('contact'),
        icon: (
          <div className="relative w-[22px] h-[22px] flex items-center justify-center">
            <LayoutGrid className="w-[21px] h-[21px] stroke-[1.75]" />
            <Search className="w-[10px] h-[10px] stroke-[2.5] absolute bottom-[-1px] right-[-1px] bg-white rounded-full" />
          </div>
        ),
      },
    ];

    return (
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white border-t border-[#E2E8F0] h-[64px] grid grid-cols-4 items-center px-1 shadow-[0_-2px_12px_rgba(15,23,42,0.06)]"
      >
        {publicItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] cursor-pointer transition-colors ${
              item.active ? 'text-[#0F47C6]' : 'text-[#111827] hover:text-[#0F47C6]'
            }`}
          >
            {item.icon}
            <span className="text-[11.5px] font-medium leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    );
  }

  // Logged-in 5-item rounded-top navigation bar matching Screenshot 7
  const authItems: {
    id: ViewRoute;
    label: string;
    active: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      active: currentView === 'home' || currentView === 'product',
      icon: (
        <Home
          className={`w-[22px] h-[22px] stroke-[1.9] ${
            currentView === 'home' ? 'fill-[#E2E8F0]' : ''
          }`}
        />
      ),
    },
    {
      id: 'add-money',
      label: 'Add Money',
      active: currentView === 'add-money' || currentView === 'manual-payment',
      icon: (
        <div className="relative flex items-center justify-center">
          <Wallet className="w-[22px] h-[22px] stroke-[1.9]" />
          <span className="absolute -top-1 -left-1.5 w-[12px] h-[12px] rounded-full bg-white text-[#061442] flex items-center justify-center text-[11px] font-extrabold leading-none">
            +
          </span>
        </div>
      ),
    },
    {
      id: 'my-orders',
      label: 'My Orders',
      active: currentView === 'my-orders',
      icon: <Bookmark className="w-[22px] h-[22px] stroke-[1.9]" />,
    },
    {
      id: 'my-codes',
      label: 'My Codes',
      active: currentView === 'my-codes',
      icon: <LayoutGrid className="w-[22px] h-[22px] stroke-[1.9]" />,
    },
    {
      id: 'my-account',
      label: 'My Account',
      active: currentView === 'my-account',
      icon: <UserCircle2 className="w-[22px] h-[22px] stroke-[1.9]" />,
    },
  ];

  return (
    <nav
      aria-label="App Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white rounded-t-[20px] border-t border-[#E2E8F0] h-[66px] grid grid-cols-5 items-center px-1 shadow-[0_-4px_16px_rgba(6,20,66,0.08)]"
    >
      {authItems.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          className={`flex flex-col items-center justify-center gap-1 h-full min-h-[44px] cursor-pointer transition-colors ${
            item.active ? 'text-[#061442]' : 'text-[#1E293B] hover:text-[#0F47C6]'
          }`}
        >
          {item.icon}
          <span
            className={`font-ui-serif text-[10.5px] leading-tight whitespace-nowrap ${
              item.active ? 'font-bold text-[#061442]' : 'font-semibold text-[#111827]'
            }`}
          >
            {item.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
