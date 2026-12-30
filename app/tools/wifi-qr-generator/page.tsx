"use client";

import { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import { ToolPageWrapper, type ToolGuide } from "@/components/tools/ToolPageWrapper";
import { Download, Eye, EyeOff } from "lucide-react";

type Encryption = "WPA" | "WEP" | "nopass";

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, "\\$1");
}

const guide = {
  slug: "wifi-qr-generator",
  steps: [
    "Enter your Wi-Fi network name (SSID) and password.",
    "Select the security type (WPA/WPA2, WEP, or No Password).",
    "Download the QR code PNG — everything is generated locally in your browser.",
  ],
  benefit: "Create a printable code for a guest network you manage. Visitors can scan it without typing a long network name or password.",
  questions: [
    ["What is an SSID?", "It is the network name. Match its spelling and capitalization exactly."],
    ["Which security type should I select?", "Use the type already configured for your guest network."],
    ["When do I select Hidden?", "Use it if the network is configured to hide its name."],
    ["What happens when the password changes?", "Generate a fresh code and replace the old printout."],
    ["Who can read the code?", "Anyone with a copy can read the encoded network details. Share it only with intended guests."],
  ],
  related: ["qr-generator", "password-generator", "passphrase-generator", "password-strength", "image-compressor", "image-resizer"],
} satisfies ToolGuide;

export default function WifiQrGeneratorPage() {
  const [ssid, setSsid] = useState("MyHomeWiFi");
  const [password, setPassword] = useState("");
  const [encryption, setEncryption] = useState<Encryption>("WPA");
  const [hidden, setHidden] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedQrDataUrl, setGeneratedQrDataUrl] = useState("");

  const wifiPayload = useMemo(() => {
    const t = encryption;
    const s = escapeWifiField(ssid);
    const p = encryption === "nopass" ? "" : escapeWifiField(password);
    return `WIFI:T:${t};S:${s};P:${p};H:${hidden ? "true" : "false"};;`;
  }, [ssid, password, encryption, hidden]);

  useEffect(() => {
    if (!ssid.trim()) return;
    let cancelled = false;
    QRCode.toDataURL(wifiPayload, { width: 320, margin: 2 })
      .then((url) => {
        if (!cancelled) setGeneratedQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setGeneratedQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [wifiPayload, ssid]);

  const qrDataUrl = ssid.trim() ? generatedQrDataUrl : "";

  return (
    <ToolPageWrapper
      toolName="Wi-Fi QR Generator"
      description="Generate a scannable Wi-Fi QR code so guests can connect without typing your password."
      guide={guide}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="wifi-ssid" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Network Name (SSID) *
            </label>
            <input
              id="wifi-ssid"
              type="text"
              value={ssid}
              onChange={(e) => setSsid(e.target.value)}
              placeholder="Enter Wi-Fi name"
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="wifi-encryption" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
              Security Type
            </label>
            <select
              id="wifi-encryption"
              value={encryption}
              onChange={(e) => setEncryption(e.target.value as Encryption)}
              className="px-3 py-2 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (Open Network)</option>
            </select>
          </div>

          {encryption !== "nopass" && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="wifi-password" className="text-[12px] font-semibold uppercase tracking-wider text-[#737373]">
                Password
              </label>
              <div className="relative">
                <input
                  id="wifi-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Wi-Fi password"
                  className="w-full px-3 py-2 pr-10 text-[13px] bg-white border border-[#E5E5E5] rounded-[8px] focus:outline-none focus:border-[#0A0A0A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#0A0A0A]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-[13px] text-[#0A0A0A] cursor-pointer">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => setHidden(e.target.checked)}
              className="rounded accent-[#0A0A0A]"
            />
            Hidden network
          </label>
        </div>

        <div className="p-6 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[8px] flex flex-col items-center gap-4">
          {qrDataUrl ? (
            <>
              <img
                src={qrDataUrl}
                alt={`Wi-Fi QR code for ${ssid}`}
                className="w-56 h-56 rounded-[6px] border border-[#E5E5E5] bg-white p-2"
              />
              <a
                href={qrDataUrl}
                download={`wifi-${ssid || "network"}.png`}
                className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#0A0A0A] text-white rounded-[8px] hover:bg-[#262626]"
              >
                <Download className="w-4 h-4" />
                Download QR PNG
              </a>
            </>
          ) : (
            <p className="text-[13px] text-[#737373] py-16">
              Enter a network name (SSID) to generate your Wi-Fi QR code.
            </p>
          )}
        </div>
      </div>
    </ToolPageWrapper>
  );
}
