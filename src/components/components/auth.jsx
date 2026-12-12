
import { useState } from "react";
import {
  Waves,
  Mail,
  Lock,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle
} from "lucide-react";
import { supabase } from "../lib/supabase";
import "./auth.css";

export default function Auth({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name.trim()
            }
          }
        });

        if (error) throw error;

         else {
          setMessage(
            "Registrasi berhasil. Silakan periksa email untuk konfirmasi akun."
          );
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        setMessage("Login berhasil!");
        onAuthSuccess?.(data.user);
      }
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-container">

        <div className="auth-brand">
          <div className="auth-logo">
            <Waves size={34} />
          </div>

          <h1>ASAS KONTINUITAS</h1>
          <p>LEARNING MANAGEMENT SYSTEM</p>

          <div className="auth-illustration">
            <Waves size={100} strokeWidth={1.2} />
            <h2>Belajar Fisika Lebih Interaktif</h2>
            <p>
              Jelajahi konsep fisika, lakukan eksperimen,
              dan tingkatkan pemahaman Anda.
            </p>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-heading">
            <span>SELAMAT DATANG</span>

            <h2>
              {isRegister
                ? "Buat Akun Siswa"
                : "Masuk ke Akun Anda"}
            </h2>

            <p>
              {isRegister
                ? "Daftarkan diri Anda untuk mulai belajar."
                : "Silakan masuk untuk melanjutkan pembelajaran."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {isRegister && (
              <div className="auth-input-group">
                <label>Nama Lengkap</label>
                <div className="auth-input-wrapper">
                  <UserRound size={19} />
                  <input
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-input-group">
              <label>Email</label>
              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label>Password</label>
              <div className="auth-input-wrapper">
                <Lock size={19} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="auth-eye"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {!isRegister && (
              <div className="auth-forgot">
                <button
                  type="button"
                  onClick={async () => {
                    setError("");
                    setMessage("");

                    if (!email) {
                      setError("Masukkan email terlebih dahulu.");
                      return;
                    }

                    const { error } =
                      await supabase.auth.resetPasswordForEmail(
                        email,
                        {
                          redirectTo: window.location.origin
                        }
                      );

                    if (error) setError(error.message);
                    else setMessage(
                      "Link pemulihan password dikirim jika email terdaftar."
                    );
                  }}
                >
                  Lupa Password?
                </button>
              </div>
            )}

            {error && (
              <div className="auth-error">{error}</div>
            )}

            {message && (
              <div className="auth-success">{message}</div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="auth-spinner" size={20} />
              ) : (
                <>
                  {isRegister ? "Daftar Sekarang" : "Masuk"}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister
              ? "Sudah memiliki akun?"
              : "Belum memiliki akun?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage("");
                setError("");
              }}
            >
              {isRegister ? "Masuk" : "Daftar Sekarang"}
            </button>
          </div>

          <div className="auth-footer">
            © 2026 ASAS KONTINUITAS
            <br />
            Learning Management System
          </div>
        </div>
      </div>
    </div>
  );
}
