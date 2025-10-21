import { Card, CardProps } from "antd";

export default function AppCard(props: CardProps) {
  return <Card bordered style={{ borderRadius: 12 }} {...props} />;
}
