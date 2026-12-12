
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { UserPlus, Users, Trash2, RefreshCw } from "lucide-react";

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function loadTeachers() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, role, created_at")
      .eq("role", "guru")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Gagal mengambil data guru: " + error.message);
    } else {
      setTeachers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadTeachers();
  }, []);

  async function handleAddTeacher(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { data, error } = await supabase.functions.invoke(
      "create-teacher",
      {
        body: {
          name,
          email,
          password,
        },
      }
    );

    if (error || data?.error) {
      setError(data?.error || error?.message || "Gagal membuat akun guru.");
    } else {
      setMessage("Akun guru berhasil dibuat.");
      setName("");
      setEmail("");
      setPassword("");
      await loadTeachers();
    }

    setSaving(false);
  }

  async function handleDeleteTeacher(id) {
    setError("Penghapusan akun guru belum diaktifkan.");
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Manajemen Guru</h1>
        <p className="mt-2 text-sm text-blue-100">
          Tambahkan dan lihat akun guru pada LMS Asas Kontinuitas.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <UserPlus size={22} />
          </div>
          <div>
            <h2 className="font-bold">Tambah Akun Guru</h2>
            <p className="text-xs text-slate-500">
              Isi identitas untuk membuat akun guru baru.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddTeacher} className="grid gap-4 md:grid-cols-2">
          <input
            className="rounded-xl border border-slate-200 p-3 text-sm"
            placeholder="Nama lengkap guru"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="rounded-xl border border-slate-200 p-3 text-sm"
            type="email"
            placeholder="Email guru"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="rounded-xl border border-slate-200 p-3 text-sm md:col-span-2"
            type="password"
            placeholder="Password (minimal 8 karakter)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 p-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60 md:col-span-2"
          >
            <UserPlus size={17} />
            {saving ? "Membuat akun..." : "Buat Akun Guru"}
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-4 break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Users size={22} />
            </div>
            <div>
              <h2 className="font-bold">Daftar Guru</h2>
              <p className="text-xs text-slate-500">
                Total {teachers.length} akun guru
              </p>
            </div>
          </div>

          <button
            onClick={loadTeachers}
            className="rounded-lg bg-slate-100 p-2 text-slate-600"
            title="Muat ulang"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Memuat data guru...</p>
        ) : teachers.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Belum ada akun guru.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">No.</th>
                  <th className="p-3">Nama Guru</th>
                  <th className="p-3">Role</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher, index) => (
                  <tr key={teacher.id} className="border-b border-slate-100">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3 font-medium">
                      {teacher.display_name}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Guru
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
