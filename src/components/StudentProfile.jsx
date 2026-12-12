import { useEffect, useState } from "react";
import { UserRound, Mail, ShieldCheck, CalendarDays, Save, KeyRound, LoaderCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function StudentProfile({ profile }) {
  const [name, setName] = useState(profile?.display_name || "");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(profile?.role || "siswa");
  const [createdAt, setCreatedAt] = useState(profile?.created_at || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) setError(authError.message);
      const user = authData?.user;
      setEmail(user?.email || "");

      if (user?.id) {
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("display_name, role, created_at")
          .eq("id", user.id)
          .maybeSingle();
        if (!active) return;
        if (profileError) {
          setError(profileError.message);
        } else if (data) {
          setName(data.display_name || user.user_metadata?.display_name || "");
          setRole(data.role || "siswa");
          setCreatedAt(data.created_at || null);
        } else {
          setName(user.user_metadata?.display_name || profile?.display_name || "");
        }
      }
      setLoading(false);
    }
    loadProfile();
    return () => { active = false; };
  }, [profile?.id, profile?.display_name]);

  const handleSave = async (event) => {
    event.preventDefault();
    setNotice("");
    setError("");
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Nama lengkap tidak boleh kosong.");
      return;
    }
    setSaving(true);
    const { data: authData } = await supabase.auth.getUser();
    const user = authData?.user;
    if (!user?.id) {
      setError("Sesi login tidak ditemukan. Silakan login kembali.");
      setSaving(false);
      return;
    }
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ display_name: cleanName })
      .eq("id", user.id);
    if (updateError) {
      setError(`Profil belum berhasil diperbarui: ${updateError.message}`);
    } else {
      await supabase.auth.updateUser({ data: { display_name: cleanName } });
      setNotice("Profil berhasil diperbarui.");
    }
    setSaving(false);
  };

  const handlePasswordReset = async () => {
    setNotice("");
    setError("");
    if (!email) {
      setError("Email akun tidak ditemukan.");
      return;
    }
    setSendingReset(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (resetError) setError(resetError.message);
    else setNotice("Tautan untuk mengatur ulang password telah diminta. Periksa email Anda.");
    setSendingReset(false);
  };

  const initials = (name || email || "S").trim().charAt(0).toUpperCase();
  const roleLabel = role === "admin" ? "Administrator" : role === "guru" ? "Guru" : "Siswa";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-blue-600 p-7 text-white md:p-9">
        <p className="text-xs font-semibold tracking-[0.2em] text-blue-100">PENGATURAN AKUN</p>
        <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">Profil Pengguna</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">Kelola informasi dasar akun CONTIFLOW dan pastikan identitas Anda selalu diperbarui.</p>
      </section>

      {notice && <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"><CheckCircle2 size={18}/>{notice}</div>}
      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle size={18}/>{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.5fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-extrabold text-blue-800 ring-8 ring-blue-50">{initials}</div>
            <h2 className="mt-5 text-xl font-bold text-slate-800">{name || "Pengguna CONTIFLOW"}</h2>
            <p className="mt-1 text-sm text-slate-500">{email || "Email tidak tersedia"}</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700"><ShieldCheck size={15}/>{roleLabel}</span>
          </div>
          <div className="mt-7 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-3 text-sm text-slate-600"><CalendarDays size={18} className="text-blue-600"/><div><p className="text-xs text-slate-400">Terdaftar sejak</p><p className="mt-1 font-medium">{createdAt ? new Date(createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "Informasi belum tersedia"}</p></div></div>
          </div>
        </section>

        <div className="space-y-6">
          <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5"><h2 className="text-lg font-bold text-slate-800">Informasi Pribadi</h2><p className="mt-1 text-sm text-slate-500">Perbarui nama yang ditampilkan pada akun Anda.</p></div>
            {loading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18}/>Memuat data profil...</div> : <>
              <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold text-slate-700">Nama lengkap</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 focus-within:border-blue-500"><UserRound size={18} className="text-slate-400"/><input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className="w-full bg-transparent text-sm outline-none" placeholder="Masukkan nama lengkap"/></div>
              <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">Alamat email</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"><Mail size={18} className="text-slate-400"/><input value={email} readOnly className="w-full bg-transparent text-sm text-slate-500 outline-none"/></div>
              <p className="mt-2 text-xs text-slate-400">Email login ditampilkan sebagai informasi akun dan tidak dapat diubah dari halaman ini.</p>
              <button type="submit" disabled={saving} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60">{saving ? <LoaderCircle className="animate-spin" size={17}/> : <Save size={17}/>}Simpan Perubahan</button>
            </>}
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4"><div className="rounded-xl bg-amber-50 p-3 text-amber-700"><KeyRound size={22}/></div><div className="flex-1"><h2 className="font-bold text-slate-800">Keamanan Akun</h2><p className="mt-1 text-sm leading-relaxed text-slate-500">Kirim tautan pemulihan ke email akun untuk mengatur ulang password.</p><button type="button" onClick={handlePasswordReset} disabled={sendingReset || !email} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{sendingReset ? <LoaderCircle className="animate-spin" size={16}/> : <Mail size={16}/>}Kirim Link Reset Password</button></div></div>
          </section>
        </div>
      </div>
    </div>
  );
}
