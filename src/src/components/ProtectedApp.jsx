
import { useAuth } from "../context/AuthProvider";
import Auth from "./auth";
import App from "../App";

export default function ProtectedApp() {
  const { user, profile, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Memuat Asas Kontinuitas...
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p>Profil pengguna belum tersedia.</p>
        <button onClick={logout} className="text-blue-700">
          Keluar
        </button>
      </div>
    );
  }

  return (
    <App profile={profile} onLogout={logout} />
  );
}
