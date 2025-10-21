import { Layout, Menu } from "antd";
import { HomeOutlined, DeploymentUnitOutlined } from "@ant-design/icons";
import { Link, useLocation } from "react-router-dom";

const { Sider } = Layout;

export default function Sidebar() {
  const { pathname } = useLocation();
  return (
    <Sider width={220} breakpoint="lg" collapsedWidth={64}>
      <div style={{ height: 48, margin: 16, background: "rgba(255,255,255,.2)", borderRadius: 8 }} />
      <Menu theme="dark" mode="inline" selectedKeys={[pathname]}>
        <Menu.Item key="/" icon={<HomeOutlined />}>
          <Link to="/">Trang chủ</Link>
        </Menu.Item>
        <Menu.Item key="/roadmaps" icon={<DeploymentUnitOutlined />}>
          <Link to="/roadmaps">Roadmaps</Link>
        </Menu.Item>
      </Menu>
    </Sider>
  );
}
