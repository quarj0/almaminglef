import { Fragment, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Homepage from "./components/Homepage";
import LoginPage from "./components/LoginPage";
import ForgotPassword from "./components/ResetPasswd";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Search from "./components/Search";
import Views from "./pages/Views";
import Settings from "./components/Settings";
import Favorite from "./pages/Favorite";
import DeleteAccount from "./components/DeleteAccountModal";
import Sidebar from "./components/Sidebar";
import AccountOverview from "./pages/AccountOverview";
import { apiClient, getAccessToken } from "./utils/api";

function App() {
  const [showModal, setShowModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const handleDeleteAccount = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchCurrentUser = async () => {
      if (!getAccessToken()) {
        if (isMounted) {
          setLoadingUser(false);
        }
        return;
      }

      if (isMounted && typeof window !== "undefined") {
        const cachedUser = window.localStorage.getItem("flirts.currentUser");
        if (cachedUser) {
          try {
            setCurrentUser(JSON.parse(cachedUser));
          } catch (error) {
            // eslint-disable-next-line no-console
            console.warn("Unable to parse cached user", error);
          }
        }
      }

      try {
        const response = await apiClient.get("/account/profiles/me/");
        if (isMounted) {
          setCurrentUser(response.data);
        }
      } catch (error) {
        if (error?.response?.status !== 401 && isMounted) {
          // eslint-disable-next-line no-console
          console.warn("Unable to load current user profile", error);
        }
      } finally {
        if (isMounted) {
          setLoadingUser(false);
        }
      }
    };

    fetchCurrentUser();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Router>
      <Fragment>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/register" element={<Homepage />} />
          <Route
            path="/login"
            element={
              <LoginPage
                onLoginSuccess={(profile) => {
                  setCurrentUser(profile);
                  setLoadingUser(false);
                }}
              />
            }
          />
          <Route path="/forget-password" element={<ForgotPassword />} />
          <Route path="/session" element={<Sidebar />}>
            <Route index element={<Navigate to="account" replace />} />
            <Route
              path="account"
              element={<AccountOverview user={currentUser} loading={loadingUser} />}
            />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/:profileId" element={<Profile />} />
            <Route path="chat/list" element={<Chat />} />
            <Route path="favorite" element={<Favorite />} />
            <Route path="find-mate" element={<Search />} />
            <Route path="views" element={<Views />} />
            <Route
              path="settings"
              element={<Settings onRequestDelete={handleDeleteAccount} />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />

        <DeleteAccount showModal={showModal} onClose={handleCloseModal} />
      </Fragment>
    </Router>
  );
}

export default App;
