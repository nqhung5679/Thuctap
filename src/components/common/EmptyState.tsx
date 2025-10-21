import { Empty } from "antd";

export default function EmptyState({ description = "Không có dữ liệu" }: { description?: string }) {
  return <Empty description={description} />;
}
