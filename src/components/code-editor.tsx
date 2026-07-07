import { basicSetup } from "codemirror";
import { indentLess, insertTab } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import { yaml } from "@codemirror/lang-yaml";
import { setDiagnostics, lintGutter, type Diagnostic } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import type { FormatterDiagnostic } from "@/features/formatters/types";

export type EditorLanguage = "json" | "yaml" | "text";

export type CursorPosition = {
  line: number;
  column: number;
};

export type CodeEditorHandle = {
  focusAt(position: number): void;
};

type CodeEditorProps = {
  value: string;
  language?: EditorLanguage;
  diagnostics?: FormatterDiagnostic[];
  readOnly?: boolean;
  ariaLabel: string;
  onChange?: (value: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
};

function getLanguageExtension(language: EditorLanguage) {
  if (language === "json") {
    return json();
  }
  if (language === "yaml") {
    return yaml();
  }
  return [];
}

function toCodeMirrorDiagnostic(diagnostic: FormatterDiagnostic): Diagnostic {
  return {
    from: diagnostic.from,
    to: Math.max(diagnostic.to, diagnostic.from + 1),
    severity: diagnostic.severity,
    message: diagnostic.message,
    source: diagnostic.source,
  };
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  function CodeEditor(
    {
      value,
      language = "text",
      diagnostics = [],
      readOnly = false,
      ariaLabel,
      onChange,
      onCursorChange,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const changeRef = useRef(onChange);
    const cursorRef = useRef(onCursorChange);
    const languageExtension = useMemo(() => getLanguageExtension(language), [language]);

    useEffect(() => {
      changeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
      cursorRef.current = onCursorChange;
    }, [onCursorChange]);

    useImperativeHandle(ref, () => ({
      focusAt(position: number) {
        const view = viewRef.current;
        if (!view) {
          return;
        }
        const target = Math.min(Math.max(position, 0), view.state.doc.length);
        view.dispatch({
          selection: { anchor: target },
          effects: EditorView.scrollIntoView(target, { y: "center" }),
        });
        view.focus();
      },
    }));

    useEffect(() => {
      if (!containerRef.current) {
        return undefined;
      }

      const state = EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          lineNumbers(),
          lintGutter(),
          languageExtension,
          EditorView.lineWrapping,
          EditorState.readOnly.of(readOnly),
          readOnly
            ? []
            : keymap.of([
                { key: "Tab", run: insertTab },
                { key: "Shift-Tab", run: indentLess },
              ]),
          EditorView.domEventHandlers({
            focus: (_event, view) => {
              view.dom.setAttribute("aria-label", ariaLabel);
            },
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              changeRef.current?.(update.state.doc.toString());
            }
            if (update.selectionSet || update.docChanged) {
              const head = update.state.selection.main.head;
              const line = update.state.doc.lineAt(head);
              cursorRef.current?.({
                line: line.number,
                column: head - line.from + 1,
              });
            }
          }),
        ],
      });

      const view = new EditorView({
        state,
        parent: containerRef.current,
      });
      view.dom.setAttribute("aria-label", ariaLabel);
      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
    }, [ariaLabel, languageExtension, readOnly]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view || view.state.doc.toString() === value) {
        return;
      }
      view.dispatch({
        changes: {
          from: 0,
          to: view.state.doc.length,
          insert: value,
        },
      });
    }, [value]);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) {
        return;
      }
      view.dispatch(
        setDiagnostics(view.state, diagnostics.map(toCodeMirrorDiagnostic)),
      );
    }, [diagnostics]);

    return <div className="h-full min-h-[260px]" ref={containerRef} />;
  },
);
