import { Route, Routes } from "react-router-dom";
import { RequireAuth } from "./auth/RequireAuth";
import Layout from "./components/Layout";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MePage from "./pages/MePage";
import PlantsPage from "./pages/PlantsPage";
import PlantPage from "./pages/PlantPage";
import GroupsPage from "./pages/GroupsPage";
import GroupPage from "./pages/GroupPage";
import MarketplacePage from "./pages/MarketplacePage";
import NewAdPage from "./pages/NewAdPage";
import MyAdsPage from "./pages/MyAdsPage";
import HomePage from "./pages/HomePage";
import MessagesPage from "./pages/MessagesPage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/messages"
          element={
            <RequireAuth>
              <MessagesPage />
            </RequireAuth>
          }
        />

        <Route
          path="/me"
          element={
            <RequireAuth>
              <MePage />
            </RequireAuth>
          }
        />

        <Route
          path="/plants"
          element={
            <RequireAuth>
              <PlantsPage />
            </RequireAuth>
          }
        />

        <Route
          path="/plants/:id"
          element={
            <RequireAuth>
              <PlantPage />
            </RequireAuth>
          }
        />

        <Route
          path="/groups"
          element={
            <RequireAuth>
              <GroupsPage />
            </RequireAuth>
          }
        />

        <Route
          path="/groups/:id"
          element={
            <RequireAuth>
              <GroupPage />
            </RequireAuth>
          }
        />

        <Route
          path="/marketplace"
          element={
            <RequireAuth>
              <MarketplacePage />
            </RequireAuth>
          }
        />

        <Route
          path="/marketplace/new"
          element={
            <RequireAuth>
              <NewAdPage />
            </RequireAuth>
          }
        />

        <Route
          path="/marketplace/mine"
          element={
            <RequireAuth>
              <MyAdsPage />
            </RequireAuth>
          }
        />

        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<div>404</div>} />
      </Routes>
    </Layout>
  );
}
