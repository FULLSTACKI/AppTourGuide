import React from 'react';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';

/* ═══════════════════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════════════════ */

interface MenuItemData {
  key: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: 'new' | 'default';
  onClick?: () => void;
}

interface MenuSectionData {
  title: string;
  items: MenuItemData[];
}

/* ═══════════════════════════════════════════════════════════════════════
   Inline SVG Icons — zero external deps
   ═══════════════════════════════════════════════════════════════════════ */

const iconClass = 'w-5 h-5';

const StoreIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const UsersIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87" />
    <path d="M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const PrinterIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
);

const GridIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);

const BoxIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const TagIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const FileTextIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const HeadphonesIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 18v-6a9 9 0 0118 0v6" />
    <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
  </svg>
);

const CreditCardIcon: React.FC<{ className?: string }> = ({ className = iconClass }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const LogOutIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const EditIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Sub-components (Presentational / "Dumb")
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Profile Header ── */
interface ProfileHeaderProps {
  displayName: string;
  phone?: string;
  avatarUrl?: string;
  onEditProfile?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  displayName,
  phone,
  avatarUrl,
  onEditProfile,
}) => {
  const initials = displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col items-center pt-8 pb-6 px-6">
      {/* Avatar */}
      <div className="relative mb-4">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-lg"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FE6A34] to-[#FF8F65]
                         flex items-center justify-center ring-4 ring-white shadow-lg">
            <span className="text-2xl font-black text-white">{initials}</span>
          </div>
        )}
        {/* Online indicator */}
        <div className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-400 rounded-full
                       border-[3px] border-white" />
      </div>

      {/* Name */}
      <h1 className="text-xl font-extrabold text-gray-900 text-center leading-tight">
        {displayName}
      </h1>

      {/* Phone */}
      {phone && (
        <p className="text-sm text-gray-400 font-medium mt-0.5">{phone}</p>
      )}

      {/* Edit Profile Button */}
      {onEditProfile && (
        <button
          onClick={onEditProfile}
          className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#FE6A34]
                     bg-orange-50 hover:bg-orange-100 active:scale-95
                     px-4 py-2 rounded-full transition-all"
        >
          <EditIcon className="w-3.5 h-3.5" />
          Sửa hồ sơ
        </button>
      )}
    </div>
  );
};

/* ── Menu Item (Single Row) ── */
interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  badge?: string;
  badgeVariant?: 'new' | 'default';
  onClick?: () => void;
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  label,
  badge,
  badgeVariant = 'default',
  onClick,
}) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-orange-50/60
               active:bg-orange-100/50 transition-colors group"
  >
    {/* Icon circle */}
    <div className="w-9 h-9 rounded-xl bg-gray-50 group-hover:bg-orange-50
                    flex items-center justify-center shrink-0 text-gray-500
                    transition-colors">
      {icon}
    </div>

    {/* Label */}
    <span className="flex-1 text-left text-sm font-semibold text-gray-700">
      {label}
    </span>

    {/* Badge */}
    {badge && (
      <span
        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full
                    ${badgeVariant === 'new'
                      ? 'bg-[#FE6A34] text-white'
                      : 'bg-gray-100 text-gray-500'}`}
      >
        {badge}
      </span>
    )}

    {/* Chevron */}
    <ChevronRightIcon className="w-4 h-4 text-gray-300 group-hover:text-gray-400 shrink-0 transition-colors" />
  </button>
);

/* ── Menu Section (Group wrapper) ── */
interface MenuSectionProps {
  title: string;
  items: MenuItemData[];
}

const MenuSection: React.FC<MenuSectionProps> = ({ title, items }) => (
  <div className="mb-4">
    {/* Section header */}
    <h2 className="px-5 mb-2 text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
      {title}
    </h2>

    {/* Card */}
    <div className="mx-4 bg-white rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-50">
      {items.map(item => (
        <MenuItem
          key={item.key}
          icon={item.icon}
          label={item.label}
          badge={item.badge}
          badgeVariant={item.badgeVariant}
          onClick={item.onClick}
        />
      ))}
    </div>
  </div>
);

/* ── Logout Button ── */
interface LogoutButtonProps {
  onLogout: () => void;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ onLogout }) => (
  <div className="px-4 mt-4 mb-6">
    <button
      onClick={onLogout}
      className="w-full flex items-center justify-center gap-2
                 bg-red-50 hover:bg-red-100 active:scale-[0.98]
                 text-red-500 font-bold text-sm
                 py-3.5 rounded-2xl transition-all"
    >
      <LogOutIcon className="w-4.5 h-4.5" />
      Đăng xuất
    </button>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Menu Data Configuration — zero hardcoding in JSX
   ═══════════════════════════════════════════════════════════════════════ */

const buildMenuSections = (handlers: {
  onNavigate?: (path: string) => void;
}): MenuSectionData[] => {
  const nav = handlers.onNavigate ?? (() => {});

  return [
    {
      title: 'Quản lý kinh doanh',
      items: [
        {
          key: 'payment-info',
          label: 'Thông tin thanh toán',
          icon: <CreditCardIcon />,
          onClick: () => nav('/dashboard/settings/payment'),
        },
        {
          key: 'staff',
          label: 'Quản lý nhân viên',
          icon: <UsersIcon />,
          onClick: () => nav('/dashboard/settings/staff'),
        },
        {
          key: 'printer',
          label: 'Cài đặt máy in',
          icon: <PrinterIcon />,
          onClick: () => nav('/dashboard/settings/printer'),
        },
      ],
    },
    {
      title: 'Thực đơn & Cấu hình',
      items: [
        {
          key: 'categories',
          label: 'Danh mục',
          icon: <GridIcon />,
          onClick: () => nav('/dashboard/menu'),
        },
        {
          key: 'products',
          label: 'Sản phẩm',
          icon: <BoxIcon />,
          onClick: () => nav('/dashboard/dishes'),
        },
        {
          key: 'service-fees',
          label: 'Phí dịch vụ',
          icon: <TagIcon />,
          badge: 'MỚI',
          badgeVariant: 'new' as const,
          onClick: () => nav('/dashboard/settings/fees'),
        },
      ],
    },
    {
      title: 'Cài đặt & Hỗ trợ',
      items: [
        {
          key: 'store-settings',
          label: 'Cài đặt quán',
          icon: <StoreIcon />,
          onClick: () => nav('/dashboard/places'),
        },
        {
          key: 'terms',
          label: 'Điều khoản dịch vụ',
          icon: <FileTextIcon />,
        },
        {
          key: 'support',
          label: 'Liên hệ hỗ trợ',
          icon: <HeadphonesIcon />,
        },
      ],
    },
  ];
};

/* ═══════════════════════════════════════════════════════════════════════
   Main — Account Page
   ═══════════════════════════════════════════════════════════════════════ */

const AccountPage: React.FC = () => {
  const { user, logout } = useAuth();

  const handleNavigate = (path: string) => {
    // Using window.location for now; can be swapped for useNavigate()
    window.location.href = path;
  };

  const handleEditProfile = () => {
    // TODO: Wire to profile edit modal/page
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const menuSections = buildMenuSections({ onNavigate: handleNavigate });

  return (
    <div className="min-h-dvh bg-gradient-to-b from-orange-50/80 to-rose-50/50 flex flex-col">

      {/* ── Profile Header ── */}
      <ProfileHeader
        displayName={user?.displayName ?? 'Người dùng'}
        onEditProfile={handleEditProfile}
      />

      {/* ── Membership Badge ── */}
      <div className="mx-4 mb-5">
        <div className="bg-gradient-to-br from-[#7B3E19] to-[#A0522D] rounded-2xl p-5
                        relative overflow-hidden shadow-lg shadow-orange-900/20">
          {/* Decorative circles */}
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5" />
          <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-base">⭐</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300/90">
                Premium Upgrade
              </span>
            </div>
            <p className="text-white font-bold text-sm leading-snug mb-3">
              Nâng cấp Giao diện Điện ảnh &amp; Trợ lý AI. Tăng 30% chốt đơn!
            </p>
            <button className="w-full bg-white/95 hover:bg-white text-[#7B3E19] font-bold
                              text-xs py-2.5 rounded-xl transition-colors active:scale-[0.98]">
              Khám phá đặc quyền
            </button>
          </div>
        </div>
      </div>

      {/* ── Menu Sections ── */}
      <div className="flex-1">
        {menuSections.map(section => (
          <MenuSection
            key={section.title}
            title={section.title}
            items={section.items}
          />
        ))}
      </div>

      {/* ── Logout ── */}
        <div className="pb-28">
            <LogoutButton onLogout={handleLogout} />
        </div>

        {/* Bottom Navigation */}
        <BottomNav/>
    </div>
  );
};

export default AccountPage;
