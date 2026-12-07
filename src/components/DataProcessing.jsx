
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Plus,
  Trash2,
  Save,
  Calculator,
  ChartLine,
  RefreshCw,
  Table,
} from "lucide-react";

const emptyRow = () => ({
  area1: "",
  velocity1: "",
  area2: "",
});

export default function DataProcessing({ profile }) {
  const [measurements, setMeasurements] = useState([
    emptyRow(),
    emptyRow(),
  ]);
  const [conclusion, setConclusion] = useState("");
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, [profile?.id]);

  async function loadData() {
    if (!profile?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("practical_data")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      setMessage("Gagal memuat data: " + error.message);
    } else if (data) {
      setRecordId(data.id);
      setMeasurements(
        Array.isArray(data.measurements) &&
        data.measurements.length
          ? data.measurements
          : [emptyRow(), emptyRow()]
      );
      setConclusion(data.conclusion || "");
    }

    setLoading(false);
  }

  function updateRow(index, field, value) {
    setMeasurements((previous) =>
      previous.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      )
    );
  }

  function addRow() {
    setMeasurements((previous) => [...previous, emptyRow()]);
  }

  function removeRow(index) {
    setMeasurements((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  // Menghitung hasil persamaan kontinuitas
  const results = measurements.map((row, index) => {
    const A1 = Number(row.area1);
    const v1 = Number(row.velocity1);
    const A2 = Number(row.area2);

    const valid =
      row.area1 !== "" &&
      row.velocity1 !== "" &&
      row.area2 !== "" &&
      Number.isFinite(A1) &&
      Number.isFinite(v1) &&
      Number.isFinite(A2) &&
      A1 > 0 &&
      v1 > 0 &&
      A2 > 0;

    const v2 = valid ? (A1 * v1) / A2 : null;
    const Q1 = valid ? A1 * v1 : null;
    const Q2 = valid ? A2 * v2 : null;

    const difference = valid
      ? Math.abs(Q1 - Q2)
      : null;

    return {
      index: index + 1,
      A1,
      v1,
      A2,
      v2,
      Q1,
      Q2,
      difference,
      valid,
    };
  });

  const validResults = results.filter((row) => row.valid);

  const averageDebit = validResults.length
    ? validResults.reduce((sum, row) => sum + row.Q1, 0) /
      validResults.length
    : 0;

  const formatNumber = (value) =>
    value === null ? "-" : value.toExponential(4);

  async function handleSave() {
    if (!profile?.id) {
      setMessage("Akun pengguna belum terdeteksi. Silakan login kembali.");
      return;
    }

    if (validResults.length < 2) {
      setMessage("Masukkan minimal dua data pengamatan yang lengkap.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      user_id: profile.id,
      title: "Pengolahan Data Asas Kontinuitas",
      measurements,
      conclusion,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (recordId) {
      result = await supabase
        .from("practical_data")
        .update(payload)
        .eq("id", recordId)
        .eq("user_id", profile.id)
        .select()
        .single();
    } else {
      result = await supabase
        .from("practical_data")
        .insert(payload)
        .select()
        .single();
    }

    if (result.error) {
      setMessage("Gagal menyimpan: " + result.error.message);
    } else {
      setRecordId(result.data.id);
      setMessage("Data pengolahan berhasil disimpan!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center">
        <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" />
        Memuat data pengamatan...
      </div>
    );
  }

  const graphPoints = validResults.flatMap((row) => [
    { area: row.A1, velocity: row.v1 },
    { area: row.A2, velocity: row.v2 },
  ]);

  const minX = graphPoints.length
    ? Math.min(...graphPoints.map((p) => p.area))
    : 0;

  const maxX = graphPoints.length
    ? Math.max(...graphPoints.map((p) => p.area))
    : 1;

  const maxY = graphPoints.length
    ? Math.max(...graphPoints.map((p) => p.velocity))
    : 1;

  const chartPoints = graphPoints.map((point) => ({
    x: 55 + ((point.area - minX) / (maxX - minX || 1)) * 410,
    y: 240 - (point.velocity / (maxY || 1)) * 220,
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-sky-100 to-blue-50 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <Calculator size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Pengolahan Data
            </h1>
            <p className="text-sm text-slate-600">
              Eksperimen Asas Kontinuitas
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-slate-800">
          Petunjuk Pengisian
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Masukkan hasil pengamatan dari simulasi PhET. Isikan
          luas penampang pertama, kecepatan pertama, dan luas
          penampang kedua. Sistem akan menghitung kecepatan
          penampang kedua berdasarkan persamaan kontinuitas.
        </p>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-slate-800">
          Persamaan Asas Kontinuitas
        </h2>

        <div className="rounded-xl bg-blue-50 p-5 text-center">
          <p className="text-3xl font-bold text-blue-700">
            A₁v₁ = A₂v₂
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Hasil kali luas penampang dan kecepatan fluida
            bernilai tetap.
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Table className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">
            Tabel Hasil Pengamatan
          </h2>
        </div>

        <p className="mb-4 text-sm text-slate-500">
          Masukkan nilai A₁, v₁, dan A₂. Nilai v₂ akan dihitung otomatis.
          Gunakan satuan m² untuk luas penampang dan m/s untuk kecepatan.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="bg-blue-50 text-left text-slate-700">
                <th className="p-3">No.</th>
                <th className="p-3">A₁ (m²)</th>
                <th className="p-3">v₁ (m/s)</th>
                <th className="p-3">A₂ (m²)</th>
                <th className="p-3">v₂ (m/s)</th>
                <th className="p-3">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {results.map((row, index) => (
                <tr key={index} className="border-b border-slate-100">
                  <td className="p-3">{index + 1}</td>

                  {["area1", "velocity1", "area2"].map((field) => (
                    <td className="p-2" key={field}>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={measurements[index][field]}
                        onChange={(e) =>
                          updateRow(index, field, e.target.value)
                        }
                        placeholder="Masukkan nilai"
                        className="w-full rounded-lg border p-2"
                      />
                    </td>
                  ))}

                  <td className="p-3 font-bold text-blue-700">
                    {row.valid ? row.v2.toFixed(4) : "-"}
                  </td>

                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      disabled={measurements.length <= 2}
                      className="rounded-lg bg-red-50 p-2 text-red-600 disabled:opacity-30"
                      title="Hapus baris"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="mt-4 flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
        >
          <Plus size={18} />
          Tambah Data Pengamatan
        </button>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          Hasil Perhitungan
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-sky-50 p-4">
            <p className="text-sm text-slate-600">
              Rata-rata Debit
            </p>
            <p className="mt-2 text-xl font-bold text-blue-700">
              {validResults.length
                ? formatNumber(averageDebit)
                : "-"}
            </p>
            <p className="text-xs text-slate-500">m³/s</p>
          </div>

          <div className="rounded-xl bg-sky-50 p-4">
            <p className="text-sm text-slate-600">
              Jumlah Data Valid
            </p>
            <p className="mt-2 text-2xl font-bold text-blue-700">
              {validResults.length}
            </p>
            <p className="text-xs text-slate-500">
              Data pengamatan
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[550px] text-sm">
            <thead className="bg-blue-50 text-slate-700">
              <tr>
                <th className="p-3 text-left">No.</th>
                <th className="p-3">Q₁ (m³/s)</th>
                <th className="p-3">Q₂ (m³/s)</th>
                <th className="p-3">Selisih Debit</th>
              </tr>
            </thead>
            <tbody>
              {validResults.map((row) => (
                <tr key={row.index} className="border-b">
                  <td className="p-3">{row.index}</td>
                  <td className="p-3 text-center">
                    {formatNumber(row.Q1)}
                  </td>
                  <td className="p-3 text-center">
                    {formatNumber(row.Q2)}
                  </td>
                  <td className="p-3 text-center">
                    {formatNumber(row.difference)}
                  </td>
                </tr>
              ))}
              {!validResults.length && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-slate-400">
                    Belum ada hasil perhitungan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 rounded-xl border border-blue-100 p-4">
          <p className="font-bold text-slate-800">
            Persamaan Pendukung: Debit Fluida
          </p>
          <p className="mt-2 text-center text-xl font-semibold text-blue-700">
            Q = A × v
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Debit pada kedua penampang dibandingkan untuk
            menunjukkan bahwa Q₁ = Q₂ pada kondisi aliran ideal.
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ChartLine className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">
            Grafik Luas Penampang terhadap Kecepatan
          </h2>
        </div>

        {validResults.length >= 2 ? (
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 500 290"
              className="h-auto w-full min-w-[300px]"
              role="img"
              aria-label="Grafik hubungan luas penampang dan kecepatan"
            >
              <line x1="55" y1="20" x2="55" y2="240" stroke="#64748b" />
              <line x1="55" y1="240" x2="475" y2="240" stroke="#64748b" />

              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1="55"
                  y1={20 + i * 55}
                  x2="465"
                  y2={20 + i * 55}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
              ))}

              {chartPoints.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r="6"
                  fill={index % 2 === 0 ? "#2563eb" : "#0ea5e9"}
                />
              ))}

              <text x="260" y="280" textAnchor="middle" fontSize="12" fill="#475569">
                Luas Penampang (m²)
              </text>

              <text
                x="15"
                y="130"
                textAnchor="middle"
                fontSize="12"
                fill="#475569"
                transform="rotate(-90 15 130)"
              >
                Kecepatan (m/s)
              </text>
            </svg>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
              <span>🔵 Penampang 1</span>
              <span>🩵 Penampang 2</span>
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Masukkan minimal dua data pengamatan lengkap untuk
            menampilkan grafik.
          </p>
        )}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-bold text-slate-800">
          Kesimpulan Praktikum
        </h2>
        <textarea
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          rows={5}
          placeholder="Jelaskan hubungan antara luas penampang dan kecepatan fluida berdasarkan hasil pengamatan..."
          className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
        />
      </div>

      {message && (
        <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-4 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        <Save size={19} />
        {saving ? "Menyimpan..." : "Simpan Hasil Pengolahan Data"}
      </button>
    </div>
  );
}
