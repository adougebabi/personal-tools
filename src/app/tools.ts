import {
  Binary,
  Braces,
  FileJson2,
  FileText,
  type LucideIcon,
} from "lucide-react";

export type ToolId = "text-compare" | "json" | "yaml" | "base64";

export type ToolDefinition = {
  id: ToolId;
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  eyebrow: string;
  icon: LucideIcon;
};

export const tools: ToolDefinition[] = [
  {
    id: "text-compare",
    path: "/text-compare",
    title: "文本比较",
    shortTitle: "文本",
    description: "比对两段文本并合并差异",
    eyebrow: "Text diff",
    icon: FileText,
  },
  {
    id: "json",
    path: "/json",
    title: "JSON 格式化",
    shortTitle: "JSON",
    description: "格式化、压缩、校验和树编辑",
    eyebrow: "JSON formatter",
    icon: Braces,
  },
  {
    id: "yaml",
    path: "/yaml",
    title: "YAML 格式化",
    shortTitle: "YAML",
    description: "格式化、校验并定位语法异常",
    eyebrow: "YAML formatter",
    icon: FileJson2,
  },
  {
    id: "base64",
    path: "/base64",
    title: "Base64 编解码",
    shortTitle: "Base64",
    description: "UTF-8 文本与 Base64 互转",
    eyebrow: "Base64 codec",
    icon: Binary,
  },
];

export function getToolByPath(pathname: string) {
  return tools.find((tool) => pathname === tool.path) ?? tools[0];
}
