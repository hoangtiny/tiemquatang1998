import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, Package, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const MobileBottomNav = () => {
  const { cartCount } = useCart();

  const navItems = [
    { to: '/', icon: Home, label: 'Trang chủ' },
    { to: '/san-pham', icon: Search, label: 'Sản phẩm' },
    // Tạm ẩn mục Tự làm hộp quà, thay bằng Kiểm tra đơn hàng
    { to: '/kiem-tra-don-hang', icon: Package, label: 'Tra đơn' },
    { to: '/gio-hang', icon: ShoppingBag, label: 'Giỏ hàng', badge: cartCount },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#800000] text-white z-50 flex items-stretch h-16 pb-safe border-t border-[#600000] shadow-[0_-4px_10px_rgba(0,0,0,0.1)]">
      {navItems.map(({ to, icon: Icon, label, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${isActive ? 'text-white font-bold' : 'text-white/70'}`
          }
        >
          <span className="relative">
            <Icon size={22} />
            {badge > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border border-[#800000]">
                {badge}
              </span>
            )}
          </span>
          <span className="text-xs leading-none">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default MobileBottomNav;
