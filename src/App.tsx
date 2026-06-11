import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import PostOffice from "@/pages/PostOffice";
import Tracking from "@/pages/Tracking";
import Market from "@/pages/Market";
import Guild from "@/pages/Guild";
import Report from "@/pages/Report";
import Leaderboard from "@/pages/Leaderboard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="/post-office" element={<PostOffice />} />
          <Route path="/tracking" element={<Tracking />} />
          <Route path="/market" element={<Market />} />
          <Route path="/guild" element={<Guild />} />
          <Route path="/report" element={<Report />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Route>
      </Routes>
    </Router>
  );
}
