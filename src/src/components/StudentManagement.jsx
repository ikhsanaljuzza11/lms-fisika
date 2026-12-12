
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Users, RefreshCw } from "lucide-react";

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStudents() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, role, created_at")
      .eq("role", "siswa")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Gagal mengambil data siswa: " + error.message);
    } else {
      setStudents(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Manajemen Siswa</h1>
        <p className="mt-2 text-sm text-blue-100">
          Lihat dan pantau akun siswa yang terdaftar pada LMS
          Asas Kontinuitas.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Users size={22} />
            </div>

            <div>
              <h2 className="font-bold">Daftar Siswa</h2>
              <p className="text-xs text-slate-500">
                Total {students.length} akun siswa
              </p>
            </div>
          </div>

          <button
            onClick={loadStudents}
            className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
            title="Muat ulang"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">
            Memuat data siswa...
          </p>
        ) : students.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Belum ada akun siswa yang terdaftar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">No.</th>
                  <th className="p-3">Nama Siswa</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Tanggal Daftar</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student, index) => (
                  <tr
                    key={student.id}
                    className="border-b border-slate-100"
                  >
                    <td className="p-3">{index + 1}</td>

                    <td className="p-3 font-medium">
                      {student.display_name}
                    </td>

                    <td className="p-3">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Siswa
                      </span>
                    </td>

                    <td className="p-3 text-slate-500">
                      {student.created_at
                        ? new Date(student.created_at).toLocaleDateString("id-ID")
                        : "-"}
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
