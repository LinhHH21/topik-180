"use client";

import { PerformancePreference } from "@/components/BrowserMetrics";

import { useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  CalendarPlus,
  Check,
  Cloud,
  Download,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { setShortcutsEnabled, useShortcutsEnabled } from "@/lib/shortcuts";
import { AudioSpeedToggle } from "@/components/AudioSpeedToggle";
import { useStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import {
  disableWebPushReminder,
  downloadStudyCalendarIcs,
  enableWebPushReminder,
  getActivePushSubscription,
  sendTestPushToThisDevice,
} from "@/lib/push-client";
import type { RomanizationMode, TargetLevel, TextbookTrack } from "@/types/curriculum";

// Supabase returns English messages; show the common ones in Vietnamese.
function authErrorVi(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email hoặc mật khẩu không đúng.";
  if (m.includes("email not confirmed")) return "Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Email này đã có tài khoản. Hãy đăng nhập.";
  if (m.includes("password should be at least")) return "Mật khẩu quá ngắn (cần ít nhất 6 ký tự).";
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "Địa chỉ email không hợp lệ.";
  if (m.includes("rate limit") || m.includes("too many")) return "Bạn thử quá nhiều lần. Hãy đợi vài phút rồi thử lại.";
  if (m.includes("fetch") || m.includes("network")) return "Không kết nối được máy chủ. Hãy kiểm tra mạng.";
  return "Không thể xử lý yêu cầu (" + message + ").";
}

export default function SettingsPage() {
  const {
    state,
    hydrated,
    updateSettings,
    supabaseEnabled,
    userId,
    userEmail,
    syncStatus,
    lastSyncedAt,
    syncNow,
    resetProgress,
    restoreBackup,
  } = useStore();
  const [backupMessage, setBackupMessage] = useState("");
  const [displayName, setDisplayName] = useState(state.settings.displayName);
  const [targetLevel, setTargetLevel] = useState<TargetLevel>(state.settings.targetLevel);
  const [startDate, setStartDate] = useState(state.settings.startDate);
  const [dailyNewVocab, setDailyNewVocab] = useState(state.settings.dailyNewVocab);
  const [reminderTime, setReminderTime] = useState(state.settings.reminderTime);
  const [romanizationMode, setRomanizationMode] = useState<RomanizationMode>(
    state.settings.romanizationMode ?? "back"
  );
  const [textbookTrack, setTextbookTrack] = useState<TextbookTrack>(
    state.settings.textbookTrack ?? "thth"
  );
  const [saved, setSaved] = useState(false);

  const [pushActive, setPushActive] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [notifMsg, setNotifMsg] = useState("");
  const [cronReady, setCronReady] = useState<boolean | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [authError, setAuthError] = useState(false);
  const shortcutsOn = useShortcutsEnabled();

  useEffect(() => {
    getActivePushSubscription().then((sub) => setPushActive(Boolean(sub)));
    fetch("/api/push/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.configured === "boolean") setCronReady(d.configured);
      })
      .catch(() => undefined);
  }, []);

  // Keep form inputs in sync after localStorage hydration & Supabase Cloud Sync
  useEffect(() => {
    if (!hydrated) return;
    setDisplayName(state.settings.displayName);
    setTargetLevel(state.settings.targetLevel);
    setStartDate(state.settings.startDate);
    setDailyNewVocab(state.settings.dailyNewVocab);
    setReminderTime(state.settings.reminderTime);
    setRomanizationMode(state.settings.romanizationMode ?? "back");
    setTextbookTrack(state.settings.textbookTrack ?? "thth");
  }, [
    hydrated,
    state.settings.displayName,
    state.settings.targetLevel,
    state.settings.startDate,
    state.settings.dailyNewVocab,
    state.settings.reminderTime,
    state.settings.romanizationMode,
    state.settings.textbookTrack,
  ]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      displayName,
      targetLevel,
      startDate,
      dailyNewVocab,
      reminderTime,
      romanizationMode,
      textbookTrack,
    });
    // Also update saved reminder_time on active push subscription in Supabase
    if (pushActive && userId) {
      const sb = createClient();
      const sub = await getActivePushSubscription();
      if (sb && sub) {
        await sb
          .from("push_subscriptions")
          .update({ reminder_time: reminderTime, updated_at: new Date().toISOString() })
          .eq("user_id", userId)
          .eq("endpoint", sub.endpoint);
      }
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleToggleWebPush = async () => {
    setPushBusy(true);
    setNotifMsg("");
    try {
      if (pushActive) {
        await disableWebPushReminder(userId);
        setPushActive(false);
        setNotifMsg("Đã tắt thông báo đẩy Web Push trên thiết bị này.");
      } else {
        if (!userId) {
          setNotifMsg("Hãy đăng nhập Supabase Cloud bên dưới trước để lưu lịch nhắc trên Cloud.");
          setPushBusy(false);
          return;
        }
        updateSettings({ reminderTime });
        const res = await enableWebPushReminder({ userId, reminderTime });
        setNotifMsg(res.message);
        if (res.ok) setPushActive(true);
      }
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestPush = async () => {
    setPushBusy(true);
    setNotifMsg("Đang gửi thông báo đẩy thử từ server Vercel...");
    try {
      const res = await sendTestPushToThisDevice();
      setNotifMsg(res.message);
    } finally {
      setPushBusy(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `topik180-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    setBackupMessage("");
    // The backup schema pulls in zod, so load it only when a file is chosen.
    const { MAX_BACKUP_BYTES, readBackupFile } = await import("@/lib/backup");
    if (file.size > MAX_BACKUP_BYTES) {
      setBackupMessage("Tệp sao lưu lớn hơn 5 MB nên không được nhập. Dữ liệu hiện tại vẫn được giữ nguyên.");
      return;
    }
    let backup;
    try {
      backup = await readBackupFile(file);
    } catch {
      setBackupMessage("Tệp sao lưu không hợp lệ. Dữ liệu hiện tại vẫn được giữ nguyên.");
      return;
    }
    const scope = userId ? "trên máy và tài khoản đang đồng bộ" : "trên máy";
    if (!window.confirm(
      `Khôi phục Ngày ${backup.settings.currentDay} với ${Object.keys(backup.srs).length} thẻ SRS? Thao tác này thay thế toàn bộ tiến độ và cài đặt ${scope}.`
    )) return;
    try {
      await restoreBackup(backup);
      setBackupMessage("Đã khôi phục tiến độ và cài đặt.");
    } catch {
      setBackupMessage("Không thể lưu bản sao lưu. Hãy kiểm tra dung lượng trình duyệt.");
    }
  };

  const handleSupabaseLogin = async (mode: "signin" | "signup") => {
    const sb = createClient();
    if (!sb) return;
    setAuthError(false);
    setAuthMsg("Đang xử lý...");
    const res =
      mode === "signin"
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/settings`,
            },
          });
    if (res.error) {
      setAuthError(true);
      setAuthMsg(authErrorVi(res.error.message));
    } else {
      setAuthMsg(
        mode === "signin"
          ? "Đăng nhập thành công!"
          : "Đã tạo tài khoản! Kiểm tra email để xác nhận."
      );
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Cài đặt học tập & Nhắc lịch</h1>
        <p className="text-sm text-slate-400 mt-1">
          Tùy chỉnh mục tiêu TOPIK 2 / TOPIK 3, bật nhắc lịch tự động hằng ngày và đồng bộ Cloud.
        </p>
      </div>

      {/* Study Preferences */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-5"
      >
        <h2 className="font-bold text-white text-lg">Hồ sơ & Lộ trình</h2>
        <PerformancePreference />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Tên hiển thị
            </label>
            <input
              id="settings-name"
              value={displayName}
              autoComplete="nickname"
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="settings-target" className="block text-xs font-medium text-slate-300 mb-1.5">
              Mục tiêu kỳ thi sau 6 tháng
            </label>
            <select
              id="settings-target"
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value as TargetLevel)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="TOPIK_2">TOPIK 2 (Chắc chắn • 1–1.5h/ngày)</option>
              <option value="TOPIK_3">TOPIK 3 (Bứt phá • 2–3h/ngày + Viết 51–54)</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-start" className="block text-xs font-medium text-slate-300 mb-1.5">
              Ngày bắt đầu lộ trình
            </label>
            <input
              id="settings-start"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="settings-daily" className="block text-xs font-medium text-slate-300 mb-1.5">
              Số từ vựng mục tiêu mỗi ngày ({dailyNewVocab} từ)
            </label>
            <input
              id="settings-daily"
              type="range"
              aria-describedby="settings-daily-help"
              min={8}
              max={30}
              value={dailyNewVocab}
              onChange={(e) => setDailyNewVocab(Number(e.target.value))}
              className="w-full accent-indigo-500 mt-2"
            />
            <p id="settings-daily-help" className="mt-1 text-xs text-slate-400">
              Trang chủ đếm thẻ SRS học lần đầu trong ngày. Số từ trong mỗi bài vẫn theo giáo trình.
            </p>
          </div>

          <div>
            <label htmlFor="settings-reminder" className="block text-xs font-medium text-slate-300 mb-1.5">
              Giờ nhắc học hằng ngày (Giờ Việt Nam)
            </label>
            <input
              id="settings-reminder"
              type="time"
              required
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="settings-romaja" className="block text-xs font-medium text-slate-300 mb-1.5">
              Phiên âm Latin (Romaja) trên Flashcard
            </label>
            <select
              id="settings-romaja"
              value={romanizationMode}
              onChange={(e) => setRomanizationMode(e.target.value as RomanizationMode)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="back">Chỉ hiện ở mặt sau (Khuyên dùng)</option>
              <option value="both">Hiện cả 2 mặt (Cho người mới tuần 1–4)</option>
              <option value="off">Tắt hẳn (Luyện đọc thuần Hangul)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="settings-track" className="block text-xs font-medium text-slate-300 mb-1.5">
              Giáo trình đồng hành 180 ngày (ghép song song sách giấy/PDF)
            </label>
            <select
              id="settings-track"
              value={textbookTrack}
              onChange={(e) => setTextbookTrack(e.target.value as TextbookTrack)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="thth">
                Tiếng Hàn Tổng Hợp dành cho người Việt Nam 1–3 (45 bài • Hàn–Việt • Khuyên dùng cho người mới)
              </option>
              <option value="yonsei">
                Giáo trình Đại học Yonsei 1-1 → 3-2 (6 cuốn / 30 chương • Hàn–Anh • Mạnh học thuật TOPIK II)
              </option>
              <option value="seoul">
                Giáo trình ĐH Quốc gia Seoul 1A → 3B (6 cuốn / 53 bài • Bản 2013 • Khớp 88 track audio Seoul 1A)
              </option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "Đã lưu cài đặt" : "Lưu thay đổi"}
        </button>
      </form>

      {/* Accessibility: single-key shortcuts and listening speed (stored on this device) */}
      <section aria-labelledby="settings-access" className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
        <h2 id="settings-access" className="font-bold text-white text-lg">Phím tắt &amp; âm thanh</h2>
        <label className="flex items-start gap-3 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={shortcutsOn}
            onChange={(e) => setShortcutsEnabled(e.target.checked)}
            className="mt-1 h-4 w-4 accent-indigo-500"
          />
          <span>
            Bật phím tắt một phím khi học thẻ (Space lật thẻ, 1–4 chấm điểm, ←/→ đổi thẻ)
            <span className="block text-xs text-slate-400">
              Tắt nếu bạn dùng trình đọc màn hình, nhập bằng giọng nói hoặc hay bấm nhầm phím.
            </span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-200">
          <span>Tốc độ đọc mặc định của các nút nghe</span>
          <AudioSpeedToggle />
        </div>
        <p className="text-xs text-slate-400">Hai lựa chọn này lưu trên thiết bị đang dùng.</p>
      </section>

      {/* Study Reminders Card (Web Push + 180-Day Calendar ICS) */}
      <div className="rounded-2xl bg-slate-900/70 border border-indigo-500/30 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-white text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" /> Nhắc lịch học hằng ngày ({reminderTime})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Hỗ trợ cả 2 chế độ: Thông báo đẩy PWA (Web Push) và Lịch lặp 180 ngày trên Lịch gốc của điện thoại.
            </p>
          </div>
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 ${
              pushActive
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {pushActive ? "Web Push: Đang bật" : "Web Push: Tắt"}
          </span>
        </div>

        {/* Option 1: Web Push */}
        <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
          <div className="text-sm font-semibold text-white">
            1. Thông báo đẩy PWA (Web Push)
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Nhận thông báo đẩy kể cả khi bạn đóng app (hỗ trợ Android Chrome, Desktop và iPhone đã cài PWA ra Màn hình chính). Bấm vào thông báo sẽ mở thẳng bài học ngày hôm nay.
          </p>
          {cronReady !== null && (
            <div
              className={`text-[11px] font-medium px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 ${
                cronReady
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-300"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {cronReady
                ? "Hệ thống nhắc lịch tự động trên Cloud (Vercel Cron mỗi giờ): Đang hoạt động"
                : "Hệ thống nhắc lịch nền chưa đủ biến môi trường trên server"}
            </div>
          )}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={pushBusy}
              onClick={handleToggleWebPush}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
                pushActive
                  ? "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
              }`}
            >
              {pushActive ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              {pushActive ? "Tắt Web Push trên máy này" : `Bật Web Push (${reminderTime})`}
            </button>

            {pushActive && (
              <button
                type="button"
                disabled={pushBusy}
                onClick={handleTestPush}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" /> Gửi thử thông báo ngay
              </button>
            )}
          </div>
          {notifMsg && <p role="status" className="text-xs text-sky-300">{notifMsg}</p>}
        </div>

        {/* Option 2: 180-Day Native Phone Calendar (.ics) */}
        <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-white">
              2. Lịch nhắc 180 ngày trên Lịch điện thoại (.ics — Chuông gốc 100% offline)
            </div>
            <p className="text-xs text-slate-400">
              Tải file <code className="text-indigo-300">.ics</code> và mở bằng Apple Calendar (iPhone) hoặc Google Calendar (Android) để tự động đổ chuông nhắc học đúng <strong>{reminderTime}</strong> suốt 180 ngày liên tiếp.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadStudyCalendarIcs({ reminderTime, startDate, targetLevel })
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0 transition"
          >
            <CalendarPlus className="w-4 h-4" /> Tải lịch nhắc 180 ngày (.ics)
          </button>
        </div>
      </div>

      {/* Supabase Cloud Auth */}
      <div
        id="cloud-sync"
        className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4 scroll-mt-24"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-white text-lg flex items-center gap-2">
            <Cloud className="w-5 h-5 text-sky-400" /> Đồng bộ Cloud (Supabase)
          </h2>
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              supabaseEnabled
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {supabaseEnabled ? "Đã kết nối" : "Chế độ Local-First"}
          </span>
        </div>

        {supabaseEnabled ? (
          userEmail ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm text-emerald-200 font-medium">
                    <ShieldCheck className="w-4 h-4" /> Đang đồng bộ Cloud: {userEmail}
                  </div>
                  <div className="text-xs text-slate-400">
                    Trạng thái:{" "}
                    <span className="text-emerald-300 font-semibold">
                      {syncStatus === "syncing"
                        ? "Đang đồng bộ..."
                        : syncStatus === "synced"
                          ? "Đã đồng bộ 2 chiều"
                          : syncStatus === "error"
                            ? "Lỗi kết nối — thử lại"
                            : "Sẵn sàng"}
                    </span>
                    {lastSyncedAt && (
                      <span>
                        {" "}
                        • Lần cuối: {new Date(lastSyncedAt).toLocaleTimeString("vi-VN")}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => syncNow()}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncStatus === "syncing" ? "animate-spin" : ""}`}
                    />
                    Đồng bộ ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => createClient()?.auth.signOut()}
                    className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    Đăng xuất
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Mọi từ vựng SRS, tiến độ 180 ngày, chuỗi ngày học, điểm thi thử và Sổ lỗi sai tự động đồng bộ giữa điện thoại & máy tính mỗi khi bạn đăng nhập cùng tài khoản này.
              </p>
            </div>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void handleSupabaseLogin("signin");
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    placeholder="Email của bạn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={authError || undefined}
                    aria-describedby={authMsg ? "login-message" : undefined}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">Mật khẩu</label>
                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    required
                    autoComplete="current-password"
                    placeholder="Mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={authError || undefined}
                    aria-describedby={authMsg ? "login-message" : undefined}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => handleSupabaseLogin("signup")}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm font-medium"
                >
                  Đăng ký mới
                </button>
              </div>
              {authMsg && (
                <p
                  id="login-message"
                  role={authError ? "alert" : "status"}
                  className={authError ? "text-sm text-rose-300 font-medium" : "text-sm text-emerald-300"}
                >
                  {authError ? "⚠ " : ""}
                  {authMsg}
                </p>
              )}
            </form>
          )
        ) : (
          <p className="text-xs text-slate-400 leading-relaxed">
            Hiện ứng dụng tự động lưu tiến độ trên trình duyệt. Thêm biến Supabase vào{" "}
            <code className="text-indigo-300">.env.local</code> để bật đồng bộ Cloud.
          </p>
        )}
      </div>

      {/* Backup & Reset */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white text-sm">Sao lưu & Khôi phục dữ liệu</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Xuất JSON để giữ một bản sao trước khi khôi phục hoặc đặt lại tiến độ.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Xuất JSON
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium focus-within:ring-2">
            <Upload className="w-3.5 h-3.5" /> Nhập JSON
            <input
              className="sr-only"
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void handleImport(file);
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ học về Ngày 1?")) {
                resetProgress();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Đặt lại tiến độ
          </button>
        </div>
        {backupMessage && <p role="status" className="w-full text-sm text-sky-200">{backupMessage}</p>}
      </div>
    </div>
  );
}
