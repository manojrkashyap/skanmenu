import ComponentCard from '@/components/cards/ComponentCard';
import CustomApexChart from '@/components/CustomApexChart';
import PageBreadcrumb from '@/components/PageBreadcrumb';
import { Col, Container, Row } from 'react-bootstrap';
import { getBasicFunnelChart, getPyramidFunnelChart } from './data';
const Page = () => {
  return <Container fluid>
      <PageBreadcrumb title="Funnel Apexchart" subtitle="Charts" />
      <Row>
        <Col xs={6}>
          <ComponentCard title="Basic Funnel">
            <CustomApexChart getOptions={getBasicFunnelChart} series={getBasicFunnelChart().series} type="bar" height={350} />
          </ComponentCard>
        </Col>
        <Col xs={6}>
          <ComponentCard title="Pyramid Funnel">
            <CustomApexChart getOptions={getPyramidFunnelChart} series={getPyramidFunnelChart().series} type="bar" height={350} />
          </ComponentCard>
        </Col>
      </Row>
    </Container>;
};
export default Page;