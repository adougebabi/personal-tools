import { NavLink, Outlet, useLocation } from "react-router";
import { ShieldCheck } from "lucide-react";
import { getToolByPath, tools } from "@/app/tools";
import { cn } from "@/lib/cn";

export function AppShell() {
  const location = useLocation();
  const activeTool = getToolByPath(location.pathname);

  return (
    <div className="min-h-dvh bg-[var(--app-bg)] text-slate-900">
      <div className="grid min-h-dvh grid-cols-[268px_minmax(0,1fr)] max-lg:grid-cols-1">
        <aside className="sticky top-0 flex h-dvh flex-col gap-6 border-r border-slate-200/80 bg-white/86 p-4 backdrop-blur-xl max-lg:static max-lg:h-auto max-lg:border-b max-lg:border-r-0">
          <div className="grid grid-cols-[42px_1fr] items-center gap-3">
            <div className="grid aspect-square w-[42px] place-items-center rounded-md border border-teal-500/30 bg-teal-100 text-sm font-black text-teal-900">
              T
            </div>
            <div className="min-w-0">
              <strong className="block truncate text-[0.95rem]">Personal Tools</strong>
              <span className="block truncate text-xs font-medium text-slate-500">
                NAS utility bench
              </span>
            </div>
          </div>

          <nav className="grid gap-1.5" aria-label="工具列表">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <NavLink
                  className={({ isActive }) =>
                    cn(
                      "grid min-h-[54px] grid-cols-[34px_1fr] items-center gap-2.5 rounded-md border p-2 text-left no-underline transition",
                      isActive
                        ? "border-teal-300 bg-teal-50 text-teal-950"
                        : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50",
                    )
                  }
                  key={tool.id}
                  to={tool.path}
                >
                  <span className="grid aspect-square w-[34px] place-items-center rounded-md border border-slate-200 bg-white text-slate-700">
                    <Icon aria-hidden="true" size={18} strokeWidth={2} />
                  </span>
                  <span className="min-w-0">
                    <strong className="block truncate text-sm">{tool.title}</strong>
                    <small className="mt-0.5 block truncate text-xs text-slate-500">
                      {tool.description}
                    </small>
                  </span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto grid gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 max-lg:hidden">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} />
              本地浏览器处理
            </span>
            <strong className="text-slate-800">输入不会上传到任何服务</strong>
          </div>
        </aside>

        <main className="grid min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-4 p-5 max-sm:p-3">
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="m-0 text-xs font-bold uppercase text-slate-500">
                {activeTool.eyebrow}
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-normal text-slate-950">
                {activeTool.title}
              </h1>
            </div>
            <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm">
              自动保存到本地浏览器
            </div>
          </header>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
