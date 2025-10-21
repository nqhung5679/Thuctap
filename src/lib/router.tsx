import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Roadmaps from "../pages/Roadmaps";
import NotFound from "../pages/NotFound";

export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/roadmaps" element={<Roadmaps />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
