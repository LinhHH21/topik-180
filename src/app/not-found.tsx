import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-4">
        <div className="text-4xl font-black text-indigo-400">404</div>
        <div className="space-y-1">
          <h1 className="text-lg font-bold text-white">Không tìm thấy trang bạn yêu cầu</h1>
          <p className="text-xs text-slate-400">
            Đường dẫn không tồn tại hoặc ngày học ngoài phạm vi 1–180.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
        >
          <Home className="w-4 h-4" /> Quay về Hôm nay
        </Link>
      </div>
    </div>
  );
}
