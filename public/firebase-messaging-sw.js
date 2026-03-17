// Scripts for firebase and firebase messaging
importScripts("https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js");
importScripts(
  "https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js"
);

// Initialize the Firebase app in the service worker
// "Default" Firebase configuration (prevents errors)
const firebaseConfig = {
  apiKey: "AIzaSyAJY2nzsEfZUMCWNzVO0at4aB0x0HoCsRU",
  authDomain: "wager-395a0.firebaseapp.com",
  projectId: "wager-395a0",
  storageBucket: "wager-395a0.appspot.com",
  messagingSenderId: "392104040446",
  appId: "1:392104040446:web:2232d72c20916a73d0d2af",
  measurementId: "G-XPWR3KXMLP",
};

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.image,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
