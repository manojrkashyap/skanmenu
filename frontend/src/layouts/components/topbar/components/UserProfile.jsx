import { userDropdownItems } from '@/layouts/components/data';
import { Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router';
import { Fragment } from 'react';
import { Dropdown, DropdownDivider, DropdownItem, DropdownMenu, DropdownToggle } from 'react-bootstrap';
import { TbChevronDown } from 'react-icons/tb';
import { useAuth } from '@/contexts/AuthContext';
import user2 from '@/assets/images/users/user-2.jpg';

const UserProfile = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleItemClick = (item) => {
    if (item.label === 'Log Out') {
      logout();
      navigate('/login');
    }
  };

  return <div className="topbar-item nav-user">
      <Dropdown align="end">
        <DropdownToggle as={'a'} className="topbar-link dropdown-toggle drop-arrow-none px-2">
          <Image src={user2} width="32" height="32" className="rounded-circle me-lg-2 d-flex" alt="user-image" />
          <div className="d-lg-flex align-items-center gap-1 d-none">
            <h5 className="my-0">{user?.full_name || 'User'}</h5>
            <TbChevronDown className="align-middle" />
          </div>
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          {userDropdownItems.map((item, idx) => <Fragment key={idx}>
              {item.isHeader ? <div className="dropdown-header noti-title">
                  <h6 className="text-overflow m-0">{item.label}</h6>
                </div> : item.isDivider ? <DropdownDivider /> : item.label === 'Log Out' ? <DropdownItem onClick={() => handleItemClick(item)} className={item.class}>
                  {item.icon && <item.icon className="me-2 fs-17 align-middle" />}
                  <span className="align-middle">{item.label}</span>
                </DropdownItem> : <DropdownItem as={Link} to={item.url ?? ''} className={item.class}>
                  {item.icon && <item.icon className="me-2 fs-17 align-middle" />}
                  <span className="align-middle">{item.label}</span>
                </DropdownItem>}
            </Fragment>)}
        </DropdownMenu>
      </Dropdown>
    </div>;
};
export default UserProfile;