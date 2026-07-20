import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "@/components/app-shell";

const TextCompareTool = lazy(() =>
  import("@/features/text-compare/text-compare-tool").then((module) => ({
    default: module.TextCompareTool,
  })),
);

const FormatterTool = lazy(() =>
  import("@/features/formatters/formatter-tool").then((module) => ({
    default: module.FormatterTool,
  })),
);

const Base64Tool = lazy(() =>
  import("@/features/base64/base64-tool").then((module) => ({
    default: module.Base64Tool,
  })),
);

function ToolFallback() {
  return (
    <div className="grid min-h-[360px] place-items-center rounded-md border border-slate-200 bg-white text-sm font-semibold text-slate-500 shadow-sm">
      正在打开工具...
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate replace to="/text-compare" />} />
        <Route
          path="text-compare"
          element={
            <Suspense fallback={<ToolFallback />}>
              <TextCompareTool />
            </Suspense>
          }
        />
        <Route
          path="json"
          element={
            <Suspense fallback={<ToolFallback />}>
              <FormatterTool key="json" kind="json" />
            </Suspense>
          }
        />
        <Route
          path="yaml"
          element={
            <Suspense fallback={<ToolFallback />}>
              <FormatterTool key="yaml" kind="yaml" />
            </Suspense>
          }
        />
        <Route
          path="base64"
          element={
            <Suspense fallback={<ToolFallback />}>
              <Base64Tool />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate replace to="/text-compare" />} />
      </Route>
    </Routes>
  );
}
