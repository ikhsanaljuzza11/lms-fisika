
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function ZoomConnect({ profile }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const status = new URLSearchParams(
    window.location.search
  ).get("zoom_oauth");

  const connectZoom = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: invokeError } =
        await supabase.functions.invoke("zoom-oauth-start", {
          body: {},
        });

      if (invokeError) {
        throw invokeError;
      }

      if (!data?.authorization_url) {
        throw new Error("Alamat otorisasi Zoom tidak tersedia.");
      }

      window.location.assign(data.authorization_url);
    } catch (err) {
      console.error("Zoom connection error:", err);
      setError(
        err.message || "Gagal menghubungkan akun Zoom."
      );
      setLoading(false);
    }
  };

  if (!["guru", "admin"].includes(profile?.role)) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
          <span className="text-2xl">🎥</span>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Integrasi Zoom Meeting
          </h2>
          <p className="text-sm text-slate-500">
            Hubungkan akun Zoom untuk memulai kelas virtual.
          </p>
        </div>
      </div>

      {status === "connected" && (
        <div className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          Akun Zoom berhasil dihubungkan.
        </div>
      )}

      {status && status !== "connected" && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          Koneksi Zoom belum berhasil. Status: {status}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={connectZoom}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Menghubungkan..." : "Hubungkan Akun Zoom"}
      </button>
    </div>
  );
}
