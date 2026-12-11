"use client";

import { useState } from "react";
import { Bell, Check, Cloud, Download, RefreshCw, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import type { TargetLevel } from "@/types/curriculum";

export default function SettingsPage() {
  const {
    state,
    updateSettings,
    supabaseEnabled,
    userEmail,
    syncStatus,
    lastSyncedAt,
    syncNow,
    resetProgress,
  } = useStore();
  const [displayName, setDisplayName] = useState(state.settings.displayName);
  const [targetLevel, setTargetLevel] = useState<TargetLevel>(state.settings.targetLevel);
  const [startDate, setStartDate] = useState(state.settings.startDate);
  const [dailyNewVocab, setDailyNewVocab] = useState(state.settings.dailyNewVocab);
  const [reminderTime, setReminderTime] = useState(state.settings.reminderTime);
  const [saved, setSaved] = useState(false);
  const [notifMsg, setNotifMsg] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      displayName,
      targetLevel,
      startDate,
      dailyNewVocab,
      reminderTime,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifMsg("Trình duyệt không hỗ trợ Browser Notification.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("TOPIK 180 — Nhắc học tiếng Hàn", {
        body: `Đã bật nhắc học hằng ngày lúc ${reminderTime}. Cố lên nhé!`,
      });
      setNotifMsg("Đã bật thông báo nhắc học thành công!");
    } else {
      setNotifMsg("Bạn chưa cấp quyền thông báo cho trình duyệt.");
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

  const handleSupabaseLogin = async (mode: "signin" | "signup") => {
    const sb = createClient();
    if (!sb) return;
    setAuthMsg("Đang xử lý...");
    const res =
      mode === "signin"
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({ email, password });
    if (res.error) {
      setAuthMsg(`Lỗi: ${res.error.message}`);
    } else {
      setAuthMsg(
        mode === "signin"
          ? "Đăng nhập Supabase thành công!"
          : "Đã tạo tài khoản! Kiểm tra email để xác nhận."
      );
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Cài đặt học tập & Đồng bộ</h1>
        <p className="text-sm text-slate-400 mt-1">
          Tùy chỉnh mục tiêu TOPIK 2 / TOPIK 3, nhắc nhở hằng ngày và sao lưu dữ liệu học.
        </p>
      </div>

      {/* Study Preferences */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-5"
      >
        <h2 className="font-bold text-white text-lg">Hồ sơ & Lộ trình</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Tên hiển thị
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Mục tiêu kỳ thi sau 6 tháng
            </label>
            <select
              value={targetLevel}
              onChange={(e) => setTargetLevel(e.target.value as TargetLevel)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="TOPIK_2">TOPIK 2 (Chắc chắn • 1–1.5h/ngày)</option>
              <option value="TOPIK_3">TOPIK 3 (Bứt phá • 2–3h/ngày + Viết 51–53)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Ngày bắt đầu lộ trình
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Số từ vựng mục tiêu mỗi ngày ({dailyNewVocab} từ)
            </label>
            <input
              type="range"
              min={8}
              max={30}
              value={dailyNewVocab}
              onChange={(e) => setDailyNewVocab(Number(e.target.value))}
              className="w-full accent-indigo-500 mt-2"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Giờ nhắc học hằng ngày
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? "Đã lưu cài đặt" : "Lưu thay đổi"}
          </button>

          <button
            type="button"
            onClick={handleEnableNotifications}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition"
          >
            <Bell className="w-4 h-4" />
            Bật nhắc học trên trình duyệt
          </button>
        </div>
        {notifMsg && <p className="text-xs text-sky-300">{notifMsg}</p>}
      </form>

      {/* Supabase Cloud Auth */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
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
                Mọi từ vựng SRS, tiến độ 180 ngày, Streak, điểm thi thử và Sổ lỗi sai tự động đồng bộ giữa điện thoại & máy tính mỗi khi bạn đăng nhập cùng tài khoản này.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Email của bạn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="password"
                  placeholder="Mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSupabaseLogin("signin")}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => handleSupabaseLogin("signup")}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm font-medium"
                >
                  Đăng ký mới
                </button>
              </div>
              {authMsg && <p className="text-xs text-sky-300">{authMsg}</p>}
            </div>
          )
        ) : (
          <p className="text-xs text-slate-400 leading-relaxed">
            Hiện ứng dụng tự động lưu toàn bộ tiến độ học, thẻ SRS và lịch sử thi ngay trên trình duyệt của bạn.
            Khi muốn đồng bộ đa thiết bị, chỉ cần thêm <code className="text-indigo-300">NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
            <code className="text-indigo-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> vào file{" "}
            <code className="text-indigo-300">.env.local</code> và chạy migration trong{" "}
            <code className="text-indigo-300">supabase/migrations/001_initial_schema.sql</code>.
          </p>
        )}
      </div>

      {/* Backup & Reset */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white text-sm">Sao lưu & Khôi phục dữ liệu</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Tải file JSON tiến độ học của bạn về máy bất cứ lúc nào.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Xuất JSON
          </button>
          <button
            onClick={() => {
              if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ học về Ngày 1?")) {
                resetProgress();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset tiến độ
          </button>
        </div>
      </div>
    </div>
  );
}
