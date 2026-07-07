import JSONEditor from "jsoneditor";
import { useEffect, useRef } from "react";
import type { JsonValue } from "@/features/formatters/types";

type JsonTreeEditorProps = {
  value: JsonValue;
  onChange: (value: JsonValue) => void;
};

export function JsonTreeEditor({ value, onChange }: JsonTreeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<JSONEditor | null>(null);
  const externalUpdateRef = useRef(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const editor = new JSONEditor(containerRef.current, {
      mode: "tree",
      modes: ["tree"],
      search: true,
      history: true,
      onChangeJSON(json) {
        if (externalUpdateRef.current) {
          return;
        }
        onChangeRef.current(json as JsonValue);
      },
    });
    editor.set(value);
    editor.expandAll();
    editorRef.current = editor;

    return () => {
      editor.destroy();
      editorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) {
      return;
    }

    try {
      externalUpdateRef.current = true;
      editor.update(value);
    } finally {
      window.setTimeout(() => {
        externalUpdateRef.current = false;
      }, 0);
    }
  }, [value]);

  return <div className="h-full min-h-[360px]" ref={containerRef} />;
}
