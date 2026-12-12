import { useState } from "react";
import {
  Waves,
  Atom,
  FlaskConical,
  ChartNoAxesCombined,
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

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <div className="auth-container">
        <div className="auth-brand" style={{ position: "relative", overflow: "hidden" }}>
          {/* Ornamen sains sebagai latar dekoratif */}
          <div aria-hidden="true" style={{
            position: "absolute", width: 330, height: 330, right: -120, top: 70,
            border: "1px solid rgba(160,235,255,.22)", borderRadius: "50%",
            boxShadow: "0 0 0 35px rgba(160,235,255,.045), 0 0 0 75px rgba(160,235,255,.035)"
          }} />
          <div aria-hidden="true" style={{
            position: "absolute", width: 230, height: 230, right: 35, bottom: 35,
            border: "1px solid rgba(160,235,255,.18)", borderRadius: "50%"
          }} />
          <div aria-hidden="true" style={{
            position: "absolute", inset: 0, opacity: .12, pointerEvents: "none",
            backgroundImage: "radial-gradient(rgba(255,255,255,.8) 1px, transparent 1px)",
            backgroundSize: "25px 25px"
          }} />

          <div className="auth-logo" style={{
            position: "relative", zIndex: 2, display: "flex", alignItems: "center",
            justifyContent: "center", background: "rgba(255,255,255,.98)",
            borderRadius: 24, boxShadow: "0 15px 40px rgba(0,20,60,.18)"
          }}>
            <svg viewBox="0 0 64 64" width="42" height="42" aria-label="Logo CONTIFLOW">
              <path d="M45 13H29C18 13 12 21 12 32s6 19 17 19h16"
                fill="none" stroke="#102D55" strokeWidth="5" strokeLinecap="round"/>
              <path d="M20 24c4 0 4-4 8-4s4 4 8 4 4-4 8-4"
                fill="none" stroke="#16B8CE" strokeWidth="3.5" strokeLinecap="round"/>
              <path d="M20 33c4 0 4-4 8-4s4 4 8 4 4-4 8-4"
                fill="none" stroke="#102D55" strokeWidth="3.5" strokeLinecap="round"/>
              <path d="M20 42c4 0 4-4 8-4s4 4 8 4 4-4 8-4"
                fill="none" stroke="#16B8CE" strokeWidth="3.5" strokeLinecap="round"/>
            </svg>
          </div>

          <h1 style={{ position: "relative", zIndex: 2, letterSpacing: "-.04em" }}>CONTIFLOW</h1>
          <p style={{ position: "relative", zIndex: 2, letterSpacing: ".2em" }}>
            DIGITAL PHYSICS LEARNING
          </p>

          <div className="auth-illustration" style={{ position: "relative", zIndex: 2 }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 18, marginBottom: 22,
              color: "#5DEBFA"
            }}>
              <Waves size={72} strokeWidth={1.7} />
              <Atom size={76} strokeWidth={1.15} />
            </div>

            <h2>Explore Physics. Experience Science.</h2>
            <p>
              Belajar fisika lebih interaktif melalui eksplorasi konsep,
              simulasi, dan eksperimen.
            </p>

            <div style={{
              display: "flex", flexWrap: "wrap", gap: 10, marginTop: 25
            }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 9, padding: "10px 13px",
                borderRadius: 14, border: "1px solid rgba(255,255,255,.2)",
                background: "rgba(255,255,255,.10)", backdropFilter: "blur(8px)"
              }}>
                <FlaskConical size={20} color="#8DF4FF"/>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em" }}>VIRTUAL LAB</span>
              </div>
              <div style={{
                display: "flex", alignItems: "center", gap: 9, padding: "10px 13px",
                borderRadius: 14, border: "1px solid rgba(255,255,255,.2)",
                background: "rgba(255,255,255,.10)", backdropFilter: "blur(8px)"
              }}>
                <ChartNoAxesCombined size={20} color="#8DF4FF"/>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em" }}>DATA EXPLORATION</span>
              </div>
            </div>

            <div aria-hidden="true" style={{
              display: "flex", gap: 8, alignItems: "center", marginTop: 28,
              color: "rgba(220,248,255,.82)", fontSize: 11, fontWeight: 700,
              letterSpacing: ".12em"
            }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#5DEBFA", boxShadow: "0 0 12px #5DEBFA" }}/>
              DISCOVER • EXPERIMENT • UNDERSTAND
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-heading">
            <span>SELAMAT DATANG</span>

            <h2>
              {isRegister ? "Buat Akun Siswa" : "Masuk ke Akun Anda"}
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
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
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

                    const { error } = await supabase.auth.resetPasswordForEmail(
                      email,
                      {
                        redirectTo: window.location.origin
                      }
                    );

                    if (error) setError(error.message);
                    else {
                      setMessage(
                        "Link pemulihan password dikirim jika email terdaftar."
                      );
                    }
                  }}
                >
                  Lupa Password?
                </button>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="auth-success">{message}</div>}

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
            {isRegister ? "Sudah memiliki akun?" : "Belum memiliki akun?"}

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
