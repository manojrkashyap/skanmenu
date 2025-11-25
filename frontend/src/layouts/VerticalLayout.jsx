import Customizer from '@/layouts/components/customizer';
import Footer from '@/layouts/components/footer';
import Sidenav from '@/layouts/components/sidenav';
import Topbar from '@/layouts/components/topbar';
import RestaurantContextBar from '@/components/RestaurantContextBar';
import { Fragment } from 'react';
const VerticalLayout = ({
  children
}) => {
  return <Fragment>
      <div className="wrapper">
        <Sidenav />

        <Topbar />

        <RestaurantContextBar />

        <div className="content-page">
          {children}

          <Footer />
        </div>
      </div>

      <Customizer />
    </Fragment>;
};
export default VerticalLayout;