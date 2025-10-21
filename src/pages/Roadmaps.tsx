import { List, Card } from "antd";

export default function Roadmaps() {
  const data = [{ title: "Frontend" }, { title: "Backend" }];
  return (
    <Card title="Danh sách Roadmap">
      <List
        dataSource={data}
        renderItem={(item) => <List.Item>{item.title}</List.Item>}
      />
    </Card>
  );
}
