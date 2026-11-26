import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { dataDate } from '../lib/data';
import { NAV } from '../lib/nav';
import { search, type Hit } from '../lib/search';

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Mục lục wiki" className="space-y-6 text-[0.95rem]">
      {NAV.map((g) => (
        <div key={g.title}>
          <p className="mb-2 px-3 font-heading text-xs font-semibold uppercase tracking-wider text-muted-fg">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((it) => (
              <li key={it.to}>
                <NavLink
                  to={it.to}
                  onClick={onNavigate}
                  className={({ isActive }) => `flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 no-underline transition-colors duration-150 hover:no-underline ${isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-fg hover:bg-muted'}`}
                >
                  <it.icon className="h-4 w-4 shrink-0" aria-hidden />
                  {it.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Hộp tìm kiếm toàn wiki (Ctrl+K). Mũi tên để chọn, Enter để mở, Esc để đóng. */
function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const hits: Hit[] = search(q);
  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);
  useEffect(() => setSel(0), [q]);
  if (!open) return null;
  const go = (h: Hit) => {
    navigate(h.to);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[10vh]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Tìm trong wiki" className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="h-5 w-5 text-muted-fg" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(hits.length - 1, s + 1)));
              else if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(0, s - 1)));
              else if (e.key === 'Enter' && hits[sel]) go(hits[sel]);
            }}
            placeholder="Tìm công pháp, vật phẩm, yêu thú, trang… (gõ không dấu cũng được)"
            aria-label="Từ khóa"
            aria-controls="search-results"
            className="min-h-[52px] w-full bg-transparent text-fg placeholder:text-muted-fg focus:outline-none focus-visible:ring-0"
          />
          <button type="button" onClick={onClose} aria-label="Đóng" className="rounded p-2 text-muted-fg hover:bg-muted">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <ul id="search-results" role="listbox" aria-label="Kết quả" className="max-h-[55vh] overflow-y-auto p-2">
          {hits.map((h, i) => (
            <li key={h.to + h.title + i} role="option" aria-selected={i === sel}>
              <button type="button" onClick={() => go(h)} onMouseEnter={() => setSel(i)} className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left ${i === sel ? 'bg-primary/10' : ''}`}>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{h.title}</span>
                  <span className="block truncate text-sm text-muted-fg">{h.sub}</span>
                </span>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-fg">{h.group}</span>
              </button>
            </li>
          ))}
          {!hits.length && <li className="px-3 py-8 text-center text-muted-fg">{q ? 'Không tìm thấy. Thử từ khóa ngắn hơn.' : 'Gõ để tìm trong toàn bộ wiki.'}</li>}
        </ul>
      </div>
    </div>
  );
}

/** Mục lục của trang đang xem: tự nhặt các tiêu đề cấp 2 có đánh dấu data-toc. */
function Toc() {
  const { pathname } = useLocation();
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  useEffect(() => {
    const t = setTimeout(() => setItems([...document.querySelectorAll<HTMLElement>('main h2[data-toc]')].map((h) => ({ id: h.id, text: h.textContent || '' }))), 50);
    return () => clearTimeout(t);
  }, [pathname]);
  if (items.length < 2) return null;
  return (
    <nav aria-label="Trong trang này" className="text-sm">
      <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-wider text-muted-fg">Trong trang này</p>
      <ul className="space-y-1 border-l border-border">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${pathname}`} onClick={(e) => (e.preventDefault(), document.getElementById(it.id)?.scrollIntoView({ behavior: 'smooth' }))} className="-ml-px block border-l border-transparent py-1 pl-3 text-muted-fg no-underline hover:border-primary hover:text-fg hover:no-underline">
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const { pathname } = useLocation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') (e.preventDefault(), setSearching(true));
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) (e.preventDefault(), setSearching(true));
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  // sang trang mới: đóng menu điện thoại, về đầu trang, đưa tiêu điểm vào nội dung cho trình đọc màn hình
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('wiki-theme', next ? 'dark' : 'light');
    } catch {
      /* chế độ riêng tư: không lưu được cũng không sao */
    }
  };

  return (
    <div className="min-h-screen">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2">
        Bỏ qua điều hướng
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-3 px-4 sm:px-6">
          <button type="button" className="btn !px-3 lg:hidden" onClick={() => setMenu(true)} aria-label="Mở mục lục" aria-expanded={menu}>
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Link to="/" className="flex items-center gap-2 font-heading text-lg font-bold text-fg no-underline hover:no-underline">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm text-on-primary">
              道
            </span>
            <span className="whitespace-nowrap">
              <span className="hidden min-[420px]:inline">Tu Tiên Survivor </span>
              <span className="min-[420px]:hidden">Tu Tiên </span>
              <span className="text-primary">Wiki</span>
            </span>
          </Link>
          <button type="button" onClick={() => setSearching(true)} className="ml-auto flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm text-muted-fg hover:text-fg sm:w-72">
            <Search className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Tìm trong wiki…</span>
            <span className="sm:hidden">Tìm</span>
            <kbd className="ml-auto hidden rounded border border-border px-1.5 text-xs sm:inline">Ctrl K</kbd>
          </button>
          <button type="button" onClick={toggleTheme} className="btn !px-3" aria-label={dark ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}>
            {dark ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[90rem] gap-8 px-4 sm:px-6">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto py-8 lg:block">
          <Sidebar />
        </aside>
        <main id="noi-dung" tabIndex={-1} className="min-w-0 flex-1 py-8 focus:outline-none focus-visible:ring-0">
          {children}
        </main>
        <aside className="no-print sticky top-16 hidden h-[calc(100vh-4rem)] w-52 shrink-0 overflow-y-auto py-8 xl:block">
          <Toc />
        </aside>
      </div>

      <footer className="mt-12 border-t border-border">
        <div className="mx-auto max-w-[90rem] space-y-1 px-4 py-8 text-sm text-muted-fg sm:px-6">
          <p>Cộng Đồng D-TEAM đóng góp, không phải trang chính thức của Tu Tiên Survivor. Tên và số liệu trong game thuộc về nhà phát triển game.</p>
          <p>Số liệu lấy từ dữ liệu của game ngày {dataDate}. Game cập nhật thường xuyên, nên con số trong game luôn là con số đúng nhất.</p>
        </div>
      </footer>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mục lục wiki">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-bg p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-heading font-semibold">Mục lục</p>
              <button type="button" className="btn !px-3" onClick={() => setMenu(false)} aria-label="Đóng mục lục">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <Sidebar onNavigate={() => setMenu(false)} />
          </div>
        </div>
      )}
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}
