"use client";
import { useState, useEffect } from "react";
import { Bell, Mail, Smartphone, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

interface Settings {
  emailAlerts: boolean;
  pushAlerts: boolean;
}

function Toggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        enabled ? "bg-blue-600" : "bg-gray-700"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    emailAlerts: true,
    pushAlerts: true,
  });
  const [saved, setSaved] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);

  useEffect(() => {
    fetch("/api/user/settings")
      .then((r) => r.json())
      .then((data) => setSettings(data));

    setPushSupported(
      "serviceWorker" in navigator && "PushManager" in window
    );
  }, []);

  async function updateSetting(key: keyof Settings, value: boolean) {
    const updated = { ...settings, [key]: value };
    setSettings(updated);

    await fetch("/api/user/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: value }),
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function requestPushPermission() {
    if (!("serviceWorker" in navigator)) return;
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return;

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    });

    await fetch("/api/notifications/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(subscription),
    });
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your notification preferences</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 mb-4 text-emerald-400 text-sm">
          <CheckCircle size={16} />
          Settings saved
        </div>
      )}

      <Card className="mb-4">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-blue-400" />
            <h2 className="font-semibold text-white">Notifications</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-5">
            {/* Email alerts */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600/10 flex items-center justify-center">
                  <Mail size={16} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Email alerts</p>
                  <p className="text-xs text-gray-400">
                    Receive price alerts and updates via email
                  </p>
                </div>
              </div>
              <Toggle
                enabled={settings.emailAlerts}
                onChange={(v) => updateSetting("emailAlerts", v)}
              />
            </div>

            <div className="border-t border-border" />

            {/* Push notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-600/10 flex items-center justify-center">
                  <Smartphone size={16} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Push notifications</p>
                  <p className="text-xs text-gray-400">
                    Real-time alerts on your device (requires iOS 16.4+)
                  </p>
                </div>
              </div>
              <Toggle
                enabled={settings.pushAlerts}
                onChange={(v) => updateSetting("pushAlerts", v)}
              />
            </div>

            {pushSupported && settings.pushAlerts && (
              <div className="ml-12 mt-2">
                <button
                  onClick={requestPushPermission}
                  className="text-xs text-blue-400 hover:text-blue-300 underline underline-offset-2"
                >
                  Enable browser push permissions →
                </button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <p className="text-xs text-gray-500 leading-relaxed">
            <strong className="text-gray-400">Push notifications on iPhone:</strong> This app
            must be added to your home screen first (tap Share → Add to Home Screen in Safari).
            Then enable push notifications above. Requires iOS 16.4 or later.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
