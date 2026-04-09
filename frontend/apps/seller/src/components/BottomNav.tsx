import React from 'react';
import { NavLink } from 'react-router-dom';

/* ═══════════════════════════════════════════════════════════════════════
   SVG Icons — inline for zero-dependency PWA
   ═══════════════════════════════════════════════════════════════════════ */

const OrdersTabIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const MenuTabIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

const RevenueTabIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <line x1="2" y1="7" x2="22" y2="7" />
    <line x1="2" y1="11" x2="22" y2="11" />
  </svg>
);

const ProfileTabIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Nav Items
   ═══════════════════════════════════════════════════════════════════════ */

interface NavItem {
  to: string;
  label: string;
  Icon: React.FC<{ className?: string }>;
  /** If true, shows the orange circle accent behind the icon when active */
  accent?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard/orders', label: 'Đơn hàng', Icon: OrdersTabIcon },
  { to: '/dashboard/menu', label: 'Thực đơn', Icon: MenuTabIcon, accent: true },
  { to: '/dashboard/revenue', label: 'Doanh thu', Icon: RevenueTabIcon },
  { to: '/dashboard/profile', label: 'Tài khoản', Icon: ProfileTabIcon },
];

/* ═══════════════════════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════════════════════ */

const BottomNav: React.FC = () => {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-100 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]
                 safe-area-bottom"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-2">
        {NAV_ITEMS.map(({ to, label, Icon, accent }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 w-16 py-1 transition-colors
               ${isActive ? 'text-[#FE6A34]' : 'text-gray-400 hover:text-gray-600'}`
            }
          >
            {({ isActive }) => (
              <>
                {/* Icon wrapper — accent circle when active + has accent flag */}
                {accent && isActive ? (
                  <div className="w-11 h-11 rounded-full bg-[#FE6A34] flex items-center justify-center
                                  -mt-5 shadow-lg shadow-orange-300/40">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                ) : (
                  <Icon className={`w-6 h-6 ${isActive ? 'text-[#FE6A34]' : ''}`} />
                )}
                <span className={`text-[10px] font-bold uppercase tracking-wider
                                  ${isActive ? 'text-[#FE6A34]' : ''}`}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
