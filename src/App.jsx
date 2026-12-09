
import { useEffect, useState } from "react";
import TeacherManagement from "./components/TeacherManagement";
import StudentManagement from "./components/StudentManagement";
import Pretest from "./components/Pretest";
import Posttest from "./components/Posttest";
import Remedial from "./components/Remedial";
import Pengayaan from "./components/Pengayaan";
import DiagnosticAssessment from "./components/DiagnosticAssessment";
import LearningActivity from "./components/LearningActivity";
import LearningActivityTeacher from "./components/LearningActivityTeacher";
import LearningContentTeacher from "./components/LearningContentTeacher";
import LKPDTeacher from "./components/LKPDTeacher";
import PracticalGuideTeacher from "./components/PracticalGuideTeacher";
import SimulationPhet from "./components/SimulationPhet";
import DataProcessing from "./components/DataProcessing";
import PracticalResults from "./components/PracticalResults";
import DiscussionTeacher from "./components/DiscussionTeacher";
import ZoomMeetingManager from "./components/ZoomMeetingManager";
import ZoomMeetingStudent from "./components/ZoomMeetingStudent";
import DiscussionPracticumTeacher from "./components/DiscussionPracticumTeacher";
import DiscussionPracticumStudent from "./components/DiscussionPracticumStudent";
import DiscussionForumStudent from "./components/DiscussionForumStudent";
import StudentQnA from "./components/StudentQnA";
import LearningContentStudent from "./components/LearningContentStudent";
import PracticalGuideStudent from "./components/PracticalGuideStudent";
import LKPDStudent from "./components/LKPDStudent";

import {
  Waves,
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  FlaskConical,
  ChartNoAxesCombined,
  MessagesSquare,
  Video,
  CalendarDays,
  Library,
  UserRound,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ArrowRight,
  Atom,
  FileText,
  Users,
  ChevronDown,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { supabase } from "./lib/supabase";
import Attendance from "./components/Attendance";

const navigation = [
  {
    title: "DASHBOARD",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Presensi Siswa", icon: Users },
      { name: "Perencanaan Pembelajaran", icon: BookOpen },
    ],
  },
{
  title: "RUANG BELAJAR",
  items: [
    {
      name: "Asesmen Awal",
      icon: ClipboardCheck,
      children: [
        { name: "Asesmen Diagnostik", icon: ClipboardCheck },
        { name: "Pre-test", icon: FileText },
      ],
    },
    { name: "Aktivitas Pembelajaran", icon: BookOpen },
  ],
},
  {
  title: "SIMULASI DAN PRAKTIKUM",
  items: [
    { name: "Panduan Praktikum", icon: BookOpen },
    { name: "Simulasi PhET", icon: FlaskConical },
    { name: "LKPD Digital", icon: FileText },
    { name: "Pengolahan Data", icon: ChartNoAxesCombined },
    { name: "Hasil Praktikum", icon: ClipboardCheck },
  ],
},
  {
  title: "RUANG DISKUSI",
  items: [
    { name: "Pertemuan Virtual", icon: Video },
    { name: "Forum Diskusi", icon: MessagesSquare },
    { name: "Diskusi Hasil Praktikum", icon: Users },
    { name: "Tanya Jawab", icon: MessagesSquare },
  ],
},
{
    title: "EVALUASI PEMBELAJARAN",
    items: [
      { name: "Post-test", icon: ClipboardCheck },
      { name: "Remedial", icon: BookOpen },
      { name: "Pengayaan", icon: GraduationCap },
    ],
  },
  {
    title: "KELAS LIVE ZOOM",
    items: [
      { name: "Jadwal Pertemuan", icon: CalendarDays },
      { name: "Link Zoom", icon: Video },
      { name: "Informasi Pembelajaran", icon: FileText },
    ],
  },
  {
    title: "MONITORING PEMBELAJARAN",
    items: [
      { name: "Progres Siswa", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "SUMBER BELAJAR",
    items: [
      { name: "Panduan LMS", icon: BookOpen },
      { name: "Daftar Pustaka", icon: Library },
    ],
  },
  {
    title: "AKUN",
    items: [
      { name: "Profil Siswa", icon: UserRound },
      { name: "Logout", icon: LogOut },
    ],
  },
];

const adminNavigation = [
  {
    title: "MENU UTAMA",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Presensi Siswa", icon: Users },
      { name: "Perencanaan Pembelajaran", icon: BookOpen },
    ],
  },
  {
    title: "MANAJEMEN PENGGUNA",
    items: [
      { name: "Manajemen Guru", icon: GraduationCap },
      { name: "Manajemen Siswa", icon: Users },
    ],
  },
  {
    title: "MANAJEMEN PEMBELAJARAN",
    items: [
      { name: "Kelas dan Mata Pelajaran", icon: Library },
      { name: "Materi Pembelajaran", icon: BookOpen },
      { name: "Asesmen dan Evaluasi", icon: ClipboardCheck },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { name: "Monitoring Pembelajaran", icon: ChartNoAxesCombined },
      { name: "Laporan Pembelajaran", icon: ChartNoAxesCombined },
    ],
  },
  {
  title: "RUANG DISKUSI",
  items: [
    { name: "Pertemuan Virtual", icon: Video },
  ],
},
  {
    title: "AKUN",
    items: [
      { name: "Profil Admin", icon: UserRound },
      { name: "Logout", icon: LogOut },
    ],
  },
];

const statistics = [
  {
    title: "Materi Dipelajari",
    value: "0 / 4",
    description: "Materi pembelajaran",
    icon: BookOpen,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Praktikum",
    value: "0 / 1",
    description: "Eksperimen selesai",
    icon: FlaskConical,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Nilai Evaluasi",
    value: "0",
    description: "Belum ada nilai",
    icon: ClipboardCheck,
    color: "bg-orange-100 text-orange-700",
  },
  {
    title: "Progres Belajar",
    value: "0%",
    description: "Capaian pembelajaran",
    icon: ChartNoAxesCombined,
    color: "bg-green-100 text-green-700",
  },
];

function App({ profile, onLogout }) {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [asesmenAwalOpen, setAsesmenAwalOpen] = useState(false);
  const [pretestScore, setPretestScore] = useState(null);
const [posttestScore, setPosttestScore] = useState(null);
const [learningProgress, setLearningProgress] = useState(0);

const loadDashboardData = async () => {
  if (!profile?.id) return;

  // Nilai yang ditampilkan hanya milik akun yang sedang login.
  const { data: results, error: resultsError } = await supabase
    .from("assessment_results")
    .select("assessment_type, score")
    .eq("user_id", profile.id);

  if (resultsError) {
    console.error("Gagal mengambil nilai:", resultsError.message);
  } else {
    const pretest = results?.find(
      (item) => item.assessment_type === "pretest"
    );
    const posttest = results?.find(
      (item) => item.assessment_type === "posttest"
    );

    setPretestScore(pretest ? Number(pretest.score) : null);
    setPosttestScore(posttest ? Number(posttest.score) : null);
  }

  // Menghitung progres dari 8 aktivitas wajib.
  const { data: activities, error: progressError } = await supabase
    .from("student_progress")
    .select("activity_key, completed")
    .eq("user_id", profile.id);

  if (progressError) {
    console.error("Gagal mengambil progres:", progressError.message);
  } else {
    const totalActivities = 8;
    const completedActivities = activities?.filter(
      (item) => item.completed
    ).length || 0;

    setLearningProgress(
      Math.round((completedActivities / totalActivities) * 100)
    );
  }
};

useEffect(() => {
  loadDashboardData();
}, [profile?.id]);

// Arahkan siswa ke menu Presensi saat membuka tautan QR dari kamera ponsel.
useEffect(() => {
  if (!profile?.id || typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  if (params.has("attendance_code")) {
    setActiveMenu("Presensi Siswa");
  }
}, [profile?.id]);


  const isDashboard = activeMenu === "Dashboard";
  const isAdmin = profile?.role === "admin";

const activeNavigation = isAdmin
  ? adminNavigation
  : navigation;

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800">

      {/* MOBILE BACKDROP */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >

        {/* LOGO */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-700 p-3 text-white">
              <Waves size={25} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold text-blue-800">
                ASAS KONTINUITAS
              </h1>
              <p className="text-[9px] tracking-widest text-slate-400">
                LEARNING MANAGEMENT SYSTEM
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
          >
            <X size={22} />
          </button>
        </div>

        
{/* NAVIGATION */}
<div className="flex-1 overflow-y-auto px-4 py-5">
  {activeNavigation.map((group) => (
    <div key={group.title} className="mb-6">
      <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-slate-400">
        {group.title}
      </p>

      <div className="space-y-1">
        {group.items.map((item) => {
          const Icon = item.icon;
          const active = activeMenu === item.name;

          if (item.children) {
            return (
              <div key={item.name}>
                <button
                  onClick={() =>
                    setAsesmenAwalOpen((previous) => !previous)
                  }
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                    item.children.some(
                      (child) => child.name === activeMenu
                    )
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {item.name}
                  </span>

                  <ChevronDown
                    size={16}
                    className={`transition-transform ${
                      asesmenAwalOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {asesmenAwalOpen && (
                  <div className="ml-5 mt-1 space-y-1 border-l-2 border-blue-100 pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive = activeMenu === child.name;

                      return (
                        <button
                          key={child.name}
                          onClick={() => {
                            setActiveMenu(child.name);
                            setSidebarOpen(false);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                            childActive
                              ? "bg-blue-700 text-white shadow-md shadow-blue-200"
                              : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          <ChildIcon size={16} />
                          <span>{child.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.name}
              onClick={() => {
                if (item.name === "Logout") {
                  onLogout();
                  return;
                }

                setActiveMenu(item.name);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                active
                  ? "bg-blue-700 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  ))}
</div>


        {/* SIDEBAR FOOTER */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-blue-50 p-3">
            <div className="flex items-center gap-2 text-blue-800">
              <Atom size={20} />
              <span className="text-xs font-bold">
                PEMBELAJARAN FISIKA
              </span>
            </div>
            <p className="mt-2 text-[10px] text-slate-500">
              Belajar, bereksperimen, dan memahami fenomena fisika.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen md:ml-72">

        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                {activeMenu}
              </h2>
              <p className="text-[10px] text-slate-400">
                Asas Kontinuitas / {activeMenu}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <button className="hidden rounded-xl bg-slate-50 p-2.5 text-slate-500 sm:block">
              <Search size={19} />
            </button>

            <button className="relative rounded-xl bg-slate-50 p-2.5 text-slate-500">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800">
  {profile?.display_name?.charAt(0)?.toUpperCase() || "S"}
</div>

              <div className="hidden sm:block">
                <p className="text-xs font-bold">
  {profile?.display_name || "Pengguna"}
</p>
<p className="text-[10px] text-slate-400">
  {profile?.role || "siswa"}
</p>
              </div>

              <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </div>
        </header>

        {/* PAGE */}
        <div className="p-4 md:p-8">
          {activeMenu === "Presensi Siswa" ? (
  <Attendance profile={profile} />
) : activeMenu === "Perencanaan Pembelajaran" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LearningActivityTeacher profile={profile} />
  ) : (
    <LearningActivity />
  
  )
  ) : activeMenu === "Aktivitas Pembelajaran" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LearningContentTeacher profile={profile} />
  ) : (
    <LearningContentStudent />
  )

) : activeMenu === "Panduan Praktikum" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <PracticalGuideTeacher profile={profile} />
  ) : (
    <PracticalGuideStudent />
  )
) : activeMenu === "Simulasi PhET" ? (
  <SimulationPhet />
  ) : activeMenu === "Pengolahan Data" ? (
  <DataProcessing profile={profile} />
  ) : activeMenu === "Hasil Praktikum" ? (
  <PracticalResults profile={profile} />

) : activeMenu === "LKPD Digital" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LKPDTeacher profile={profile} />
  ) : (
    <LKPDStudent profile={profile} />
  )
) : activeMenu === "Pertemuan Virtual" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <ZoomMeetingManager profile={profile} />
  ) : (
    <ZoomMeetingStudent profile={profile} />
  )

) : activeMenu === "Forum Diskusi" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <DiscussionTeacher profile={profile} />
  ) : (
    <DiscussionForumStudent profile={profile} />
  )
) : activeMenu === "Diskusi Hasil Praktikum" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <DiscussionPracticumTeacher profile={profile} />
  ) : (
    <DiscussionPracticumStudent profile={profile} />
  )
) : activeMenu === "Tanya Jawab" ? (
  <StudentQnA profile={profile} />
  ) : activeMenu === "Asesmen Diagnostik" ? (
    <DiagnosticAssessment
      profile={profile}
      onBack={() => setActiveMenu("Dashboard")}
    />

) : activeMenu === "Pre-test" ? (
  <Pretest
    profile={profile}
    onSaved={loadDashboardData}
    onBack={() => setActiveMenu("Dashboard")}
  />
) : activeMenu === "Post-test" ? (
  <Posttest
    profile={profile}
    onSaved={loadDashboardData}
    onBack={() => setActiveMenu("Dashboard")}
    onNavigate={setActiveMenu}
  />
) : activeMenu === "Remedial" ? (
  <Remedial
    profile={profile}
    onBack={() => setActiveMenu("Dashboard")}
    onNavigate={setActiveMenu}
  />
) : activeMenu === "Pengayaan" ? (
  <Pengayaan
    profile={profile}
    onBack={() => setActiveMenu("Dashboard")}
  />
) : activeMenu === "Manajemen Siswa" ? (
  <StudentManagement />
) : activeMenu === "Manajemen Guru" ? (
  <TeacherManagement />
) : isDashboard && isAdmin ? (
  <>
    {/* DASHBOARD ADMIN */}
    <section className="mb-8 rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-500 p-8 text-white">
      <p className="mb-3 text-xs font-semibold tracking-widest text-blue-100">
        ADMINISTRATOR
      </p>

      <h1 className="text-3xl font-extrabold">
        Selamat Datang, {profile?.display_name || "Admin"}!
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100">
        Kelola pengguna, kelas, materi, asesmen, dan aktivitas
        pembelajaran pada LMS Asas Kontinuitas.
      </p>
    </section>

    <section className="mb-8">
      <h2 className="mb-5 text-lg font-bold">
        Ringkasan Sistem
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Guru", value: "Belum tersedia", icon: GraduationCap },
          { title: "Total Siswa", value: "Belum tersedia", icon: Users },
          { title: "Materi Pembelajaran", value: "Belum tersedia", icon: BookOpen },
          { title: "Aktivitas Pembelajaran", value: "Belum tersedia", icon: ChartNoAxesCombined },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Icon size={22} />
              </div>

              <p className="text-xs text-slate-500">
                {item.title}
              </p>

              <h3 className="mt-2 text-lg font-bold">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>
    </section>

    <section>
      <h2 className="mb-5 text-lg font-bold">
        Pengelolaan LMS
      </h2>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          {
            title: "Manajemen Guru",
            description: "Mengelola akun dan data guru.",
            menu: "Manajemen Guru",
            icon: GraduationCap,
          },
          {
            title: "Manajemen Siswa",
            description: "Melihat dan mengelola akun siswa.",
            menu: "Manajemen Siswa",
            icon: Users,
          },
          {
            title: "Materi Pembelajaran",
            description: "Mengelola materi pembelajaran.",
            menu: "Materi Pembelajaran",
            icon: BookOpen,
          },
          {
            title: "Kelas dan Mata Pelajaran",
            description: "Mengatur kelas pembelajaran.",
            menu: "Kelas dan Mata Pelajaran",
            icon: Library,
          },
          {
            title: "Asesmen dan Evaluasi",
            description: "Mengelola asesmen dan evaluasi.",
            menu: "Asesmen dan Evaluasi",
            icon: ClipboardCheck,
          },
          {
            title: "Monitoring Pembelajaran",
            description: "Memantau aktivitas guru dan siswa.",
            menu: "Monitoring Pembelajaran",
            icon: ChartNoAxesCombined,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              onClick={() => setActiveMenu(item.menu)}
              className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Icon size={24} />
              </div>

              <h3 className="font-bold text-slate-800">
                {item.title}
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                {item.description}
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-blue-700">
                Kelola Sekarang
                <ArrowRight size={15} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
 </>
) : isDashboard ? (
  <>
    {/* WELCOME BANNER */}
    <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-500 p-6 text-white md:p-9">

                <div className="relative z-10 max-w-2xl">
                  <p className="mb-3 text-xs font-semibold tracking-widest text-blue-100">
                    SELAMAT DATANG
                  </p>

                  <h1 className="mb-3 text-2xl font-extrabold leading-tight md:text-4xl">
                    Selamat Datang di
                    <br />
                    Asas Kontinuitas!
                  </h1>

                  <p className="max-w-lg text-sm leading-relaxed text-blue-100">
                    Pelajari konsep fisika melalui materi interaktif,
                    eksperimen, pengolahan data, dan evaluasi pembelajaran.
                  </p>

                  <button
                    onClick={() => setActiveMenu("Perencanaan Pembelajaran")}
                    className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50"
                  >
                    Mulai Belajar
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

                <div className="pointer-events-none absolute -bottom-28 right-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

                <Waves
                  size={150}
                  className="pointer-events-none absolute bottom-5 right-8 hidden text-white/20 md:block"
                />
              </section>

              
{/* STATISTICS - NILAI DAN PROGRES */}
<section className="mb-9">
  <div className="mb-5">
    <h2 className="text-lg font-bold">
      Ringkasan Pembelajaran
    </h2>
    <p className="mt-1 text-xs text-slate-400">
      Pantau nilai dan perkembangan aktivitas belajar Anda.
    </p>
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

    {/* NILAI PRE-TEST */}
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        <ClipboardCheck size={21} />
      </div>
      <p className="text-xs text-slate-500">Nilai Pre-test</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {pretestScore !== null ? pretestScore : "-"}
        <span className="ml-1 text-sm font-medium text-slate-400">
          / 100
        </span>
      </h3>
      <p className="text-[11px] text-slate-400">
        {pretestScore !== null ? "Sudah dikerjakan" : "Belum dikerjakan"}
      </p>
    </div>

    {/* NILAI POST-TEST */}
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
        <GraduationCap size={21} />
      </div>
      <p className="text-xs text-slate-500">Nilai Post-test</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {posttestScore !== null ? posttestScore : "-"}
        <span className="ml-1 text-sm font-medium text-slate-400">
          / 100
        </span>
      </h3>
      <p className="text-[11px] text-slate-400">
        {posttestScore !== null ? "Sudah dikerjakan" : "Belum dikerjakan"}
      </p>
    </div>

    {/* PROGRES PEMBELAJARAN */}
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
        <ChartNoAxesCombined size={21} />
      </div>
      <p className="text-xs text-slate-500">Progres Pengerjaan</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {learningProgress}%
      </h3>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-500"
          style={{ width: `${learningProgress}%` }}
        />
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        Persentase aktivitas yang selesai
      </p>
    </div>

  </div>
</section>

              <section className="mb-9">

                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold">
                      Ruang Belajar
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Materi pembelajaran Fisika.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveMenu("Perencanaan Pembelajaran")}
                    className="text-xs font-bold text-blue-700"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">

                  {/* MATERIAL */}
                  <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200">
                      <BookOpen size={60} className="text-blue-700/70" />
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-700">
                        MATERI FISIKA
                      </span>

                      <h3 className="mb-2 mt-3 font-bold">
                        Asas Kontinuitas
                      </h3>

                      <p className="text-xs leading-relaxed text-slate-500">
                        Pelajari hubungan luas penampang, kecepatan
                        aliran, dan debit fluida dalam persamaan
                        kontinuitas.
                      </p>

                      <button
                        onClick={() => setActiveMenu("Perencanaan Pembelajaran")}
                        className="mt-5 flex items-center gap-2 text-xs font-bold text-blue-700"
                      >
                        Pelajari Materi
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>

                  {/* EXPERIMENT */}
                  <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-purple-100 to-blue-100">
                      <FlaskConical size={60} className="text-purple-700/70" />
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-[10px] font-bold text-purple-700">
                        EKSPERIMEN
                      </span>

                      <h3 className="mb-2 mt-3 font-bold">
                        Praktikum Asas Kontinuitas
                      </h3>

                      <p className="text-xs leading-relaxed text-slate-500">
                        Amati perubahan kecepatan fluida ketika
                        melewati saluran dengan luas penampang
                        yang berbeda.
                      </p>

                      <button
                        onClick={() => setActiveMenu("Panduan Praktikum")}
                        className="mt-5 flex items-center gap-2 text-xs font-bold text-purple-700"
                      >
                        Mulai Praktikum
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* BOTTOM CARDS */}
              <section className="grid gap-5 lg:grid-cols-2">

                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <CalendarDays size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        Jadwal Pembelajaran
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Informasi pertemuan berikutnya
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-semibold">
                      Belum ada jadwal pertemuan
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Jadwal akan ditampilkan setelah guru menambahkannya.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <BookOpen size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        Aktivitas Pembelajaran
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Aktivitas yang dapat dilakukan
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveMenu("Pre-test")}
                      className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-left text-xs hover:bg-blue-50"
                    >
                      Kerjakan Pre-test
                      <ArrowRight size={16} className="text-blue-700" />
                    </button>

                    <button
                      onClick={() => setActiveMenu("Panduan Praktikum")}
                      className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-left text-xs hover:bg-blue-50"
                    >
                      Pelajari Panduan Praktikum
                      <ArrowRight size={16} className="text-blue-700" />
                    </button>
                  </div>
                </div>
              </section>
                        </>
          ) : activeMenu === "Manajemen Guru" ? (
            <TeacherManagement />
          ) : (
            /* TEMPORARY PAGE */
            <section className="flex min-h-[450px] flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">

              <div className="mb-5 rounded-2xl bg-blue-50 p-5 text-blue-700">
                <Waves size={45} />
              </div>

              <h1 className="text-2xl font-bold">
                {activeMenu}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                Halaman {activeMenu} sudah tersedia dalam navigasi
                Asas Kontinuitas. Fitur dan kontennya akan kita
                bangun pada tahap berikutnya.
              </p>

              <button
                onClick={() => setActiveMenu("Dashboard")}
                className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Kembali ke Dashboard
              </button>
            </section>
          )}

          {/* FOOTER */}
          <footer className="mt-10 border-t border-slate-200 py-5 text-center text-[11px] text-slate-400">
            ASAS KONTINUITAS © 2026 | Learning Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
