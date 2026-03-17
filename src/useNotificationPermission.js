// useNotificationPermission.js
import { useState, useEffect } from "react";
import { getToken } from "firebase/messaging";
import { messaging } from "./helper/firebase";

const useNotificationPermission = () => {
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const requestPermission = async () => {
      if (!messaging) {
        return;
      }
      if (!("Notification" in window)) {
        alert("This browser does not support desktop notification");
      }
      try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          const token = await getToken(messaging, {
            vapidKey:
              "BLQUsB6D3TIWBQumvoc0Wk1CfrN3QSRFHPDcET3JJ6PvqrTCqSpFEEW3ZV0ROv8KaF4wSmgerXTYDXNz1wydKjk",
          });
          setToken(token);
          console.log("Token generated: ", token);
        } else if (permission === "denied") {
          console.warn("You denied the notification request");
        }
      } catch (err) {
        setError("Failed to get permission or token");
        console.error("Error: ", err);
      }
    };

    requestPermission();
  }, []);

  return { token, error };
};

export default useNotificationPermission;
