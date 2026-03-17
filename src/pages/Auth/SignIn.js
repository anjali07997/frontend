import { useState, useCallback } from "react";
import { Button, Card } from "antd";
import { useNavigate } from "react-router";
import MyLifeSaverLogo from "../../assets/images/mylifesaverLogo.png";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { Severty, ShowToast } from "../../helper/toast";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";
import { useAuthContext } from "../../context/AuthContext";
import { app } from "../../helper/firebase";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const CONFIG_NOT_FOUND_MSG =
  "Google Sign-In not configured. In Firebase Console: (1) Authentication → Get started → Sign-in method → Enable Google and save. (2) In Google Cloud Console (same project): APIs & Services → Credentials → create Web application OAuth client → add Authorized origins (e.g. http://localhost:3000).";

const AUTH_ERROR_MESSAGES = {
  POPUP_BLOCKED: "Popup was blocked. Allow popups or try again.",
  NO_USER: "Sign in failed. No user returned.",
  NO_TOKEN: "Failed to get sign-in token",
  LOGIN_FAILED: "Login failed. Invalid response.",
  GOOGLE_SIGNIN_FAILED: "Google sign in failed",
  DEFAULT: "Could not sign in with Google",
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

function getAuthErrorMessage(err) {
  if (!err) return AUTH_ERROR_MESSAGES.DEFAULT;

  const code = err?.code || "";
  const message = (err?.message || "").toUpperCase();
  const errors = err?.errors || [];
  const firstErrorMsg = errors[0]?.message || "";
  const responseMsg = err?.response?.data?.message;

  const isConfigNotFound =
    code === "auth/configuration-not-found" ||
    code === "auth/operation-not-allowed" ||
    message === "CONFIGURATION_NOT_FOUND" ||
    firstErrorMsg === "CONFIGURATION_NOT_FOUND" ||
    responseMsg === "CONFIGURATION_NOT_FOUND";

  if (isConfigNotFound) return CONFIG_NOT_FOUND_MSG;
  if (code === "auth/popup-blocked") return AUTH_ERROR_MESSAGES.POPUP_BLOCKED;
  if (code === "auth/cancelled-popup-request") return null;
  if (code === "auth/popup-closed-by-user") return null;

  return err?.message || AUTH_ERROR_MESSAGES.DEFAULT;
}

function GoogleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      style={{ marginRight: 8, verticalAlign: "middle" }}
      aria-hidden
    >
      <path
        fill="#fff"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#fff"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#fff"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#fff"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { setIsLoggedIn, setUserProfile } = useAuthContext();
  const navigate = useNavigate();
  const { request } = useRequest();
  const auth = getAuth(app);

  const sendTokenToBackend = useCallback(
    (idToken) => {
      request({
        url: apiPath.googleLogin,
        method: "POST",
        data: { idToken },
        onSuccess: (res) => {
          setLoading(false);
          const payload = res?.data ?? res;
          const token = payload?.token;
          const user = payload?.user;

          if (!token || !user) {
            ShowToast(AUTH_ERROR_MESSAGES.LOGIN_FAILED, Severty.ERROR);
            return;
          }

          const userType = user?.userType || user?.type;
          if (userType === "user") {
            ShowToast(
              res?.message ?? "Users with role 'user' are not allowed to access the panel.",
              Severty.ERROR
            );
            return;
          }

          const normalizedUser = { ...user, type: user.type || user.userType };
          setIsLoggedIn(true);
          localStorage.setItem("token", token);
          localStorage.setItem("userProfile", JSON.stringify(normalizedUser));
          setUserProfile(normalizedUser);
          ShowToast(res?.message ?? "Signed in successfully", Severty.SUCCESS);
          const t = normalizedUser.type || normalizedUser.userType;
          if (t === "Admin") navigate("/sub-admin");
          else if (t === "SubAdmin") navigate("/user-management");
          else navigate("/");
        },
        onError: (err) => {
          setLoading(false);
          const msg =
            err?.response?.data?.message ??
            err?.message ??
            AUTH_ERROR_MESSAGES.GOOGLE_SIGNIN_FAILED;
          ShowToast(msg, Severty.ERROR);
        },
      });
    },
    [request, setIsLoggedIn, setUserProfile, navigate]
  );

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);

      if (!result?.user) {
        setLoading(false);
        ShowToast(AUTH_ERROR_MESSAGES.NO_USER, Severty.ERROR);
        return;
      }

      let idToken;
      try {
        idToken = await result.user.getIdToken();
      } catch (tokenErr) {
        setLoading(false);
        ShowToast(
          tokenErr?.message ?? AUTH_ERROR_MESSAGES.NO_TOKEN,
          Severty.ERROR
        );
        return;
      }

      if (!idToken) {
        setLoading(false);
        ShowToast(AUTH_ERROR_MESSAGES.NO_TOKEN, Severty.ERROR);
        return;
      }

      sendTokenToBackend(idToken);
    } catch (err) {
      setLoading(false);
      const msg = getAuthErrorMessage(err);
      if (msg) ShowToast(msg, Severty.ERROR);
    }
  };

  return (
    <div className="main-new_login-page-main-classs">
      <div className="login-header-main" />
      <Card className="main-new_login-page-main-card">
        <div className="header-login">
          <img src={MyLifeSaverLogo} alt="My Life Saver" style={{ maxWidth: "100%", height: "auto", maxHeight: 56, marginBottom: 12 }} />
          <h6>Sign in with Google to access your account</h6>
        </div>

        <div className="google-signin-wrap" style={{ marginTop: 24 }}>
          <Button
            type="primary"
            size="large"
            block
            loading={loading}
            onClick={handleGoogleLogin}
            icon={<GoogleIcon />}
          >
            Sign in with Google
          </Button>
        </div>
      </Card>
    </div>
  );
}
