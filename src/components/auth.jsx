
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
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name.trim()
            }
          }
        });

        if (error) throw error;

        setMessage(
          "Registrasi berhasil. Silakan periksa email untuk konfirmasi akun."
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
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

  const handleForgotPassword = async () => {
    setError("");
    setMessage("");

    if (!email) {
      setError("Masukkan email terlebih dahulu.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "Link pemulihan password dikirim jika email terdaftar."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-container">

        {/* BRAND CONTIFLOW */}
        <div className="auth-brand">

          <div className="auth-logo">
            <Waves size={36} strokeWidth={2.5} />
          </div>

          <h1>CONTIFLOW</h1>
          <p className="auth-brand-subtitle">
            DIGITAL PHYSICS LEARNING
          </p>

          <div className="auth-illustration">

            <div className="auth-wave-icon">
              <Waves size={112} strokeWidth={1.6} />
            </div>

            <h2>
              Explore Physics.
              <br />
              Experience Science.
            </h2>

            <p>
              Belajar fisika lebih interaktif melalui eksplorasi konsep,
              simulasi, dan eksperimen.
            </p>

            <div className="auth-brand-footer">
              <span>EXPLORE</span>
              <span className="auth-footer-dot">•</span>
              <span>EXPERIMENT</span>
              <span className="auth-footer-dot">•</span>
              <span>DISCOVER</span>
            </div>

          </div>
        </div>

        {/* FORM LOGIN */}
        <div className="auth-card">

          <div className="auth-heading">
            <span>WELCOME TO CONTIFLOW</span>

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
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan password"
                      : "Tampilkan password"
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
                  onClick={handleForgotPassword}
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
                <LoaderCircle
                  className="auth-spinner"
                  size={20}
                />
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
            © 2026 CONTIFLOW
            <br />
            DIGITAL PHYSICS LEARNING
          </div>

        </div>
      </div>
    </div>
  );
}
