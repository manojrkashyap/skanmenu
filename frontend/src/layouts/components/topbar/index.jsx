import { useLayoutContext } from '@/context/useLayoutContext';
import LogoutButton from '@/layouts/components/topbar/components/LogoutButton';
import { Image } from 'react-bootstrap';
import { Link } from 'react-router';
import { Button, Container } from 'react-bootstrap';
import { TbMenu4 } from 'react-icons/tb';
import logoDark from '@/assets/images/logo-black.png';
import logoSm from '@/assets/images/logo-sm.png';
import logo from '@/assets/images/logo.png';
const Topbar = () => {
  const {
    sidenav,
    changeSideNavSize,
    showBackdrop
  } = useLayoutContext();
  const toggleSideNav = () => {
    const html = document.documentElement;
    const currentSize = html.getAttribute('data-sidenav-size');
    if (currentSize === 'offcanvas') {
      html.classList.toggle('sidebar-enable');
      showBackdrop();
    } else if (sidenav.size === 'compact') {
      changeSideNavSize(currentSize === 'compact' ? 'condensed' : 'compact', false);
    } else {
      changeSideNavSize(currentSize === 'condensed' ? 'default' : 'condensed');
    }
  };
  return <header className="app-topbar">
      <Container fluid className="topbar-menu">
        <div className="d-flex align-items-center gap-2">
          <div className="logo-topbar">
            <Link to="/" className="logo-light">
              <span className="logo-lg">
                <Image src={logo} alt="logo" width={92.3} height={26} />
              </span>
              <span className="logo-sm">
                <Image src={logoSm} alt="small logo" width={30.55} height={26} />
              </span>
            </Link>

            <Link to="/" className="logo-dark">
              <span className="logo-lg">
                <Image src={logoDark} alt="dark logo" width={92.3} height={26} />
              </span>
              <span className="logo-sm">
                <Image src={logoSm} alt="small logo" width={30.55} height={26} />
              </span>
            </Link>
          </div>

          <Button variant="primary" onClick={toggleSideNav} className="sidenav-toggle-button btn-icon">
            <TbMenu4 className="fs-22" />
          </Button>



        </div>

        <div className="d-flex align-items-center gap-2">
          <LogoutButton />
        </div>
      </Container>
    </header>;
};
export default Topbar;