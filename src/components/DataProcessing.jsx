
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

  // Pisahkan data penampang 1 dan 2 agar masing-masing seri
  // terhubung dengan garis sesuai urutan luas penampang.
  const graphSeries = [
    {
      name: "Penampang 1",
      color: "#2563eb",
      points: validResults
        .map((row) => ({ area: row.A1, velocity: row.v1 }))
        .sort((a, b) => a.area - b.area),
    },
    {
      name: "Penampang 2",
      color: "#0ea5e9",
      points: validResults
        .map((row) => ({ area: row.A2, velocity: row.v2 }))
        .sort((a, b) => a.area - b.area),
    },
  ];

  const graphPoints = graphSeries.flatMap((series) => series.points);
  const maxX = Math.max(1, ...graphPoints.map((point) => point.area));
  const maxY = Math.max(1, ...graphPoints.map((point) => point.velocity));
  const plot = { left: 68, right: 475, top: 22, bottom: 238 };
  const xFor = (value) => plot.left + (value / maxX) * (plot.right - plot.left);
  const yFor = (value) => plot.bottom - (value / maxY) * (plot.bottom - plot.top);
  const xTicks = Array.from({ length: 6 }, (_, index) => (maxX * index) / 5);
  const yTicks = Array.from({ length: 6 }, (_, index) => (maxY * index) / 5);
  const chartSeries = graphSeries.map((series) => ({
    ...series,
    points: series.points.map((point) => ({
      ...point,
      x: xFor(point.area),
      y: yFor(point.velocity),
    })),
  }));
  const tickLabel = (value) => Number(value.toPrecision(3)).toString();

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
              viewBox="0 0 520 315"
              className="h-auto w-full min-w-[320px]"
              role="img"
              aria-label="Grafik hubungan luas penampang dan kecepatan dengan garis penghubung data"
            >
              {yTicks.map((tick, index) => {
                const y = yFor(tick);
                return (
                  <g key={`y-${index}`}>
                    <line x1={plot.left} y1={y} x2={plot.right} y2={y}
                      stroke="#cbd5e1" strokeDasharray="4 5" />
                    <text x={plot.left - 10} y={y + 4} textAnchor="end"
                      fontSize="10" fill="#64748b">{tickLabel(tick)}</text>
                  </g>
                );
              })}

              {xTicks.map((tick, index) => {
                const x = xFor(tick);
                return (
                  <g key={`x-${index}`}>
                    <line x1={x} y1={plot.top} x2={x} y2={plot.bottom}
                      stroke="#e2e8f0" strokeDasharray="4 5" />
                    <text x={x} y={plot.bottom + 18} textAnchor="middle"
                      fontSize="10" fill="#64748b">{tickLabel(tick)}</text>
                  </g>
                );
              })}

              <line x1={plot.left} y1={plot.top} x2={plot.left} y2={plot.bottom}
                stroke="#475569" strokeWidth="1.5" />
              <line x1={plot.left} y1={plot.bottom} x2={plot.right} y2={plot.bottom}
                stroke="#475569" strokeWidth="1.5" />

              {chartSeries.map((series) => (
                <g key={series.name}>
                  {series.points.length > 1 && (
                    <polyline
                      points={series.points.map((point) => `${point.x},${point.y}`).join(" ")}
                      fill="none"
                      stroke={series.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {series.points.map((point, index) => (
                    <circle key={`${series.name}-${index}`} cx={point.x} cy={point.y}
                      r="5.5" fill={series.color} stroke="#fff" strokeWidth="1.5">
                      <title>{series.name}: A = {point.area}, v = {point.velocity}</title>
                    </circle>
                  ))}
                </g>
              ))}

              <text x={(plot.left + plot.right) / 2} y="300" textAnchor="middle"
                fontSize="12" fill="#475569">Luas Penampang (m²)</text>
              <text x="17" y={(plot.top + plot.bottom) / 2} textAnchor="middle"
                fontSize="12" fill="#475569"
                transform={`rotate(-90 17 ${(plot.top + plot.bottom) / 2})`}>
                Kecepatan (m/s)
              </text>
            </svg>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
              {chartSeries.map((series) => (
                <span key={series.name} className="inline-flex items-center gap-2">
                  <span className="inline-block h-1 w-6 rounded"
                    style={{ backgroundColor: series.color }} />
                  {series.name}
                </span>
              ))}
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
