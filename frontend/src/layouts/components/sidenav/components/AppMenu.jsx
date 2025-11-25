import { useLayoutContext } from '@/context/useLayoutContext';
import { scrollToElement } from '@/helpers/layout';
import { menuItems } from '@/layouts/components/data';
import { Link, useLocation } from 'react-router';
import { useEffect, useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { TbChevronDown } from 'react-icons/tb';
import { useAuth } from '@/contexts/AuthContext';
const MenuItemWithChildren = ({
  item,
  openMenuKey,
  setOpenMenuKey,
  level = 0
}) => {
  const {
    pathname
  } = useLocation();
  const isTopLevel = level === 0;
  const [localOpen, setLocalOpen] = useState(false);
  const [didAutoOpen, setDidAutoOpen] = useState(false);
  const isChildActive = children => children.some(child => child.url && pathname.endsWith(child.url) || child.children && isChildActive(child.children));
  const isActive = isChildActive(item.children || []);
  const isOpen = isTopLevel ? openMenuKey === item.key : localOpen;
  useEffect(() => {
    if (isTopLevel && isActive && !didAutoOpen) {
      setOpenMenuKey(item.key);
      setDidAutoOpen(true);
    }
    if (!isTopLevel && isActive && !didAutoOpen) {
      setLocalOpen(true);
      setDidAutoOpen(true);
    }
  }, [isActive, isTopLevel, item.key, setOpenMenuKey, didAutoOpen]);
  const toggleOpen = () => {
    if (isTopLevel) {
      setOpenMenuKey(isOpen ? null : item.key);
    } else {
      setLocalOpen(prev => !prev);
    }
  };
  return <li className={`side-nav-item ${isOpen ? 'active' : ''}`}>
      <button onClick={toggleOpen} className="side-nav-link" aria-expanded={isOpen}>
        {item.icon && <span className="menu-icon">
            <item.icon />
          </span>}
        <span className="menu-text">{item.label}</span>
        {item.badge ? <span className={`badge bg-${item.badge.variant}`}>{item.badge.text}</span> : <span className="menu-arrow">
            <TbChevronDown />
          </span>}
      </button>
      <Collapse in={isOpen}>
        <div>
          <ul className="sub-menu">
            {(item.children || []).map(child => child.children ? <MenuItemWithChildren key={child.key} item={child} openMenuKey={openMenuKey} setOpenMenuKey={setOpenMenuKey} level={level + 1} /> : <MenuItem key={child.key} item={child} />)}
          </ul>
        </div>
      </Collapse>
    </li>;
};
const MenuItem = ({
  item
}) => {
  const {
    pathname
  } = useLocation();
  const isActive = item.url && pathname.endsWith(item.url);
  const {
    sidenav,
    hideBackdrop
  } = useLayoutContext();
  const toggleBackdrop = () => {
    if (sidenav.size === 'offcanvas') {
      hideBackdrop();
    }
  };

  // Handle external links (open in new tab)
  if (item.isExternal) {
    return <li className={`side-nav-item ${isActive ? 'active' : ''}`}>
        <a href={item.url ?? '/'} target="_blank" rel="noopener noreferrer" className={`side-nav-link  ${isActive ? 'active' : ''} ${item.isDisabled ? 'disabled' : ''} ${item.isSpecial ? 'special-menu' : ''}`}>
          {item.icon && <span className="menu-icon">
              <item.icon />
            </span>}
          <span className="menu-text">{item.label}</span>
          {item.badge && <span className={`badge text-bg-${item.badge.variant} opacity-50`}>{item.badge.text}</span>}
        </a>
      </li>;
  }

  return <li className={`side-nav-item ${isActive ? 'active' : ''}`}>
      <Link to={item.url ?? '/'} onClick={toggleBackdrop} className={`side-nav-link  ${isActive ? 'active' : ''} ${item.isDisabled ? 'disabled' : ''} ${item.isSpecial ? 'special-menu' : ''}`}>
        {item.icon && <span className="menu-icon">
            <item.icon />
          </span>}
        <span className="menu-text">{item.label}</span>
        {item.badge && <span className={`badge text-bg-${item.badge.variant} opacity-50`}>{item.badge.text}</span>}
      </Link>
    </li>;
};
const AppMenu = () => {
  const [openMenuKey, setOpenMenuKey] = useState(null);
  const { user, currentRestaurant } = useAuth();

  const scrollToActiveLink = () => {
    const activeItem = document.querySelector('.side-nav-link.active');
    if (activeItem) {
      const simpleBarContent = document.querySelector('#sidenav .simplebar-content-wrapper');
      if (simpleBarContent) {
        const offset = activeItem.offsetTop - window.innerHeight * 0.4;
        scrollToElement(simpleBarContent, offset, 500);
      }
    }
  };

  useEffect(() => {
    setTimeout(() => scrollToActiveLink(), 100);
  }, []);

  // Filter and transform menu items based on user role
  const getFilteredMenuItems = () => {
    if (!user) return [];

    const isSuperAdmin = user.role === 'super_admin';
    const isRestaurantAdmin = user.role === 'restaurant_admin';
    const restaurantId = currentRestaurant?.id || null;
    const restaurantSlug = currentRestaurant?.slug || null;

    return menuItems.filter(item => {
      // Filter based on role flags
      if (isSuperAdmin) {
        // Super admin: hide restaurant admin items unless in restaurant context
        if (item.isRestaurantAdmin && !currentRestaurant) return false;
      }

      if (isRestaurantAdmin) {
        // Restaurant admin: hide super admin items, show only restaurant admin items
        if (item.isSuperAdmin) return false;
        // For items without explicit role flags, hide them (except titles without isSuperAdmin flag)
        if (!item.isTitle && !item.isRestaurantAdmin && item.key !== 'menu') return false;
      }

      return true;
    }).map(item => {
      // Replace placeholders with actual values
      if (item.url) {
        let url = item.url;

        // Replace :restaurantId placeholder
        if (url.includes(':restaurantId') && restaurantId) {
          url = url.replace(':restaurantId', restaurantId);
        }

        // Replace :restaurantSlug placeholder
        if (url.includes(':restaurantSlug') && restaurantSlug) {
          url = url.replace(':restaurantSlug', restaurantSlug);
        }

        if (url !== item.url) {
          return { ...item, url };
        }
      }
      return item;
    });
  };

  const filteredMenuItems = getFilteredMenuItems();

  // Debug: Log the user and filtered items
  useEffect(() => {
    console.log('AppMenu - User:', user);
    console.log('AppMenu - Current Restaurant:', currentRestaurant);
    console.log('AppMenu - Filtered items:', filteredMenuItems);
  }, [user, currentRestaurant]);

  return <ul className="side-nav">
      {filteredMenuItems.map(item => item.isTitle ? <li className="side-nav-title" key={item.key}>
            {item.label}
          </li> : item.children ? <MenuItemWithChildren key={item.key} item={item} openMenuKey={openMenuKey} setOpenMenuKey={setOpenMenuKey} /> : <MenuItem key={item.key} item={item} />)}
    </ul>;
};
export default AppMenu;