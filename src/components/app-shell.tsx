import { NavLink, Outlet, useLocation } from "react-router";
import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { getToolByPath, tools } from "@/app/tools";
import { cn } from "@/lib/cn";

export function AppShell() {
  const location = useLocation();
  const activeTool = getToolByPath(location.pathname);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-dvh bg-[var(--app-bg)] text-slate-900">
      <div
        className={cn(
          "grid min-h-dvh transition-[grid-template-columns] duration-200 max-lg:grid-cols-1",
          sidebarCollapsed
            ? "grid-cols-[76px_minmax(0,1fr)]"
            : "grid-cols-[268px_minmax(0,1fr)]",
        )}
      >
        <aside
          className={cn(
            "sticky top-0 flex h-dvh flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur-xl max-lg:static max-lg:h-auto max-lg:border-b max-lg:border-r-0",
            sidebarCollapsed ? "items-center gap-4 p-3" : "gap-5 p-4",
          )}
        >
          <div
            className={cn(
              "grid w-full items-center gap-3",
              sidebarCollapsed ? "grid-cols-1 justify-items-center" : "grid-cols-[42px_1fr]",
            )}
          >
            <div className="grid aspect-square w-[42px] place-items-center rounded-md border border-slate-200 bg-slate-950 text-sm font-black text-white">
              T
            </div>
            <div className={cn("min-w-0", sidebarCollapsed ? "sr-only" : "")}>
              <strong className="block truncate text-[0.95rem]">Personal Tools</strong>
              <span className="block truncate text-xs font-medium text-slate-500">
                NAS utility bench
              </span>
            </div>
          </div>

          <button
            aria-label={sidebarCollapsed ? "展开工具栏" : "收起工具栏"}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/20",
              sidebarCollapsed ? "w-10" : "w-full",
            )}
            onClick={() => setSidebarCollapsed((value) => !value)}
            type="button"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={16} />
            ) : (
              <>
                <PanelLeftClose size={16} />
                收起工具栏
              </>
            )}
          </button>

          <nav
            className={cn("grid w-full gap-1.5", sidebarCollapsed ? "justify-items-center" : "")}
            aria-label="工具列表"
          >
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <NavLink
                  aria-label={tool.title}
                  className={({ isActive }) =>
                    cn(
                      "grid min-h-[54px] items-center gap-2.5 rounded-md border p-2 text-left no-underline transition",
                      sidebarCollapsed
                        ? "w-[46px] grid-cols-1 justify-items-center"
                        : "grid-cols-[34px_1fr]",
                      isActive
                        ? "border-slate-300 bg-slate-100 text-slate-950"
                        : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50",
                    )
                  }
                  key={tool.id}
                  title={tool.title}
                  to={tool.path}
                >
                  <span className="grid aspect-square w-[34px] place-items-center rounded-md border border-slate-200 bg-white text-slate-700">
                    <Icon aria-hidden="true" size={18} strokeWidth={2} />
                  </span>
                  <span className={cn("min-w-0", sidebarCollapsed ? "sr-only" : "")}>
                    <strong className="block truncate text-sm">{tool.title}</strong>
                    <small className="mt-0.5 block truncate text-xs text-slate-500">
                      {tool.description}
                    </small>
                  </span>
                </NavLink>
              );
            })}
          </nav>

          <div
            className={cn(
              "mt-auto grid gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 max-lg:hidden",
              sidebarCollapsed ? "justify-items-center" : "",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={15} />
              <span className={sidebarCollapsed ? "sr-only" : ""}>本地浏览器处理</span>
            </span>
            <strong className={cn("text-slate-800", sidebarCollapsed ? "sr-only" : "")}>
              输入不会上传到任何服务
            </strong>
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
