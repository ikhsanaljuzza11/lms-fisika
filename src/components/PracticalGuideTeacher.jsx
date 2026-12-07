
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  BookOpen,
  Plus,
  Trash2,
  Save,
  RefreshCw,
} from "lucide-react";

export default function PracticalGuideTeacher({ profile }) {
  const [title, setTitle] = useState("Panduan Praktikum Asas Kontinuitas");
  const [objectives, setObjectives] = useState([""]);
  const [toolsMaterials, setToolsMaterials] = useState([""]);
  const [steps, setSteps] = useState([""]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadGuide();
  }, []);

  async function loadGuide() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("practical_guides")
      .select("*")
      .eq("slug", "asas-kontinuitas")
      .maybeSingle();

    if (error) {
      setMessage("Gagal mengambil data: " + error.message);
      setLoading(false);
      return;
    }

    if (data) {
      setTitle(data.title || "");
      setObjectives(
        Array.isArray(data.objectives) && data.objectives.length
          ? data.objectives
          : [""]
      );
      setToolsMaterials(
        Array.isArray(data.tools_materials) && data.tools_materials.length
          ? data.tools_materials
          : [""]
      );
      setSteps(
        Array.isArray(data.steps) && data.steps.length
          ? data.steps
          : [""]
      );
    }

    setLoading(false);
  }

  function updateItem(setter, items, index, value) {
    setter(items.map((item, i) => (i === index ? value : item)));
  }

  function addItem(setter, items) {
    setter([...items, ""]);
  }

  function removeItem(setter, items, index) {
    setter(items.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (!title.trim()) {
      setMessage("Judul praktikum harus diisi.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      slug: "asas-kontinuitas",
      title: title.trim(),
      objectives: objectives.filter((item) => item.trim()),
      tools_materials: toolsMaterials.filter((item) => item.trim()),
      steps: steps.filter((item) => item.trim()),
      updated_by: profile?.id,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("practical_guides")
      .upsert(payload, { onConflict: "slug" });

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      setMessage("Panduan praktikum berhasil disimpan!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" />
        Memuat panduan praktikum...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-sky-100 to-blue-50 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <BookOpen size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Panduan Praktikum
            </h1>
            <p className="text-sm text-slate-600">
              Kelola panduan kegiatan eksperimen siswa
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Judul Praktikum
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masukkan judul praktikum"
            className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
          />
        </div>

        <section>
          <h2 className="mb-3 font-bold text-slate-800">
            1. Tujuan Praktikum
          </h2>
          <div className="space-y-2">
            {objectives.map((item, index) => (
              <div key={index} className="flex gap-2">
                <input
                  value={item}
                  onChange={(e) =>
                    updateItem(setObjectives, objectives, index, e.target.value)
                  }
                  placeholder={`Tujuan praktikum ${index + 1}`}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3"
                />
                <button
                  type="button"
                  onClick={() =>
                    removeItem(setObjectives, objectives, index)
                  }
                  className="rounded-xl bg-red-50 px-3 text-red-600"
                  title="Hapus tujuan"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addItem(setObjectives, objectives)}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-600"
          >
            <Plus size={17} /> Tambah Tujuan
          </button>
        </section>

        <section>
          <h2 className="mb-3 font-bold text-slate-800">
            2. Perangkat dan Media Simulasi
          </h2>
          <div className="space-y-2">
            {toolsMaterials.map((item, index) => (
              <div key={index} className="flex gap-2">
                <input
                  value={item}
                  onChange={(e) =>
                    updateItem(
                      setToolsMaterials,
                      toolsMaterials,
                      index,
                      e.target.value
                    )
                  }
                  placeholder={`Perangkat atau media simulasi ${index + 1}`}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3"
                />
                <button
                  type="button"
                  onClick={() =>
                    removeItem(setToolsMaterials, toolsMaterials, index)
                  }
                  className="rounded-xl bg-red-50 px-3 text-red-600"
                  title="Hapus alat atau bahan"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addItem(setToolsMaterials, toolsMaterials)}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-600"
          >
            <Plus size={17} /> Tambah Perangkat/Media
          </button>
        </section>

        <section>
          <h2 className="mb-3 font-bold text-slate-800">
            3. Langkah-Langkah Praktikum
          </h2>
          <div className="space-y-2">
            {steps.map((item, index) => (
              <div key={index} className="flex gap-2">
                <textarea
                  value={item}
                  onChange={(e) =>
                    updateItem(setSteps, steps, index, e.target.value)
                  }
                  placeholder={`Langkah praktikum ${index + 1}`}
                  rows={2}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 p-3"
                />
                <button
                  type="button"
                  onClick={() => removeItem(setSteps, steps, index)}
                  className="rounded-xl bg-red-50 px-3 text-red-600"
                  title="Hapus langkah"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addItem(setSteps, steps)}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-600"
          >
            <Plus size={17} /> Tambah Langkah
          </button>
        </section>

        {message && (
          <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={19} />
          {saving ? "Menyimpan..." : "Simpan Panduan Praktikum"}
        </button>
      </div>
    </div>
  );
}
