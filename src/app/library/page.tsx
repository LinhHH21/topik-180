import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, Laptop, Bookmark } from "lucide-react";

export const metadata = { title: "Thư viện Seoul" };

export default function LibraryPage() {
  return <div className="space-y-8">
    <div className="pt-3"><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Góc học cùng giáo trình</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Một cuốn sách. Một khoảng tập trung.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">Đọc Seoul 1A, nghe lại từng đoạn và ghi chú ngay cạnh trang sách. Giáo trình và Workbook đã có sẵn; chọn sách để đọc ngay và tiếp tục từ trang đang đọc vào lần sau.</p>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      {([{ id: "student", label: "Student’s Book", ko: "서울대 한국어", title: "Giáo trình Seoul 1A", color: "from-emerald-700 to-teal-950", note: "Học từ vựng, ngữ pháp và luyện nghe cùng 88 track có sẵn." },
        { id: "workbook", label: "Workbook", ko: "서울대 한국어 · 워크북", title: "Bài tập Seoul 1A", color: "from-indigo-600 to-indigo-950", note: "Mở sách bài tập, đánh dấu câu cần ôn và lưu ghi chú theo trang." }]).map(book =>
        <Link href={book.id === "workbook" ? "/seoul-workbook/1a/read" : "/seoul/1a/read"} key={book.id} className="group flex min-w-0 gap-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-emerald-500/50 sm:p-7">
          <div aria-hidden="true" className={`relative flex aspect-[3/4] w-28 shrink-0 flex-col justify-between overflow-hidden rounded-r-xl border-l-4 border-white/20 bg-gradient-to-br ${book.color} p-3 shadow-xl sm:w-36 sm:p-4`}>
            <span className="text-[9px] tracking-widest text-white/65">SEOUL NATIONAL UNIVERSITY</span>
            <div><p lang="ko" className="korean-text text-sm font-semibold text-white/90">서울대<br />한국어</p><p className="mt-1 text-4xl font-light text-white sm:text-5xl">1A<span className="text-emerald-200">.</span></p></div>
            <span className="text-[10px] text-white/60">{book.label}</span>
          </div>
          <div className="flex min-w-0 flex-col justify-center"><p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">Sơ cấp · Quyển 1A</p><h2 className="mt-2 text-lg font-bold sm:text-xl">{book.title}</h2><p lang="ko" className="mt-1 text-xs text-slate-500">{book.ko}</p><p className="mt-4 text-xs leading-6 text-slate-400">{book.note}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">Vào phòng đọc <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span></div>
        </Link>)}
    </div>
    <div className="grid gap-4 rounded-2xl border border-slate-800 p-5 sm:grid-cols-3">
      {[[BookOpen, "Đọc theo nhịp của bạn", "Chuyển trang, phóng to và mở rộng không gian đọc."], [Headphones, "Nghe ngay bên trang sách", "Chọn chương và track từ audio Student’s Book sẵn có."], [Bookmark, "Giữ lại điều cần nhớ", "Đánh dấu trang, ghi chú riêng cho từng tài liệu."]].map(([Icon, title, text]) => {
        const FeatureIcon = Icon as typeof Laptop;
        return <div key={String(title)} className="p-2"><FeatureIcon size={20} className="mb-3 text-emerald-400" /><h3 className="text-sm font-semibold">{String(title)}</h3><p className="mt-2 text-xs leading-6 text-slate-400">{String(text)}</p></div>;
      })}
    </div>
    <p className="flex items-start gap-2 text-xs leading-6 text-slate-500"><Laptop size={16} className="mt-1 shrink-0" />Hai sách Seoul 1A đã được tích hợp sẵn. Tiến độ và ghi chú được lưu trên trình duyệt. Bạn vẫn có thể chọn “Mở PDF” để đọc tài liệu khác từ thiết bị.</p>
  </div>;
}
