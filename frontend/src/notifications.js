const API = "http://127.0.0.1:8000";

const VAPID_PUBLIC_KEY =
  "BNVlRuRJt3gvOIZvpnoK_Mdn8TScmT88Cvy3dPVmWdvzNRKlQADyere0Ue6uchMwCEym5mKR4CoUxz-0aLarkyA";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from(rawData, (char) => char.charCodeAt(0));
}

export async function enableNotifications() {
  try {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      return {
        success: false,
        message: "Your browser does not support notifications.",
      };
    }

    const donorPhone = localStorage.getItem("userPhone");

    if (!donorPhone) {
      return {
        success: false,
        message: "Please log in with your phone number first.",
      };
    }

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      return {
        success: false,
        message: "Please allow notifications in Chrome.",
      };
    }

    const registration = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    const response = await fetch(`${API}/notifications/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        donor_phone: donorPhone,
        subscription: subscription.toJSON(),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.detail || "Could not save notification subscription.",
      );
    }

    return {
      success: true,
      message: "Notifications enabled successfully!",
    };
  } catch (error) {
    console.error("Notification setup failed:", error);
    return {
      success: false,
      message: error.message || "Unable to enable notifications.",
    };
  }
}
