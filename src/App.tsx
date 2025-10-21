import AppLayout from "./layouts/AppLayout";
import Router from "./lib/router";

export default function App() {
  return (
    <AppLayout>
      <Router />
    </AppLayout>
  );
}
