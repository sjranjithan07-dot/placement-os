import React from 'react';
import Editor, { OnChange } from '@monaco-editor/react';

export interface CodeEditorProps {
  value: string;
  language?: string;
  onChange?: (val: string | undefined) => void;
  height?: string | number;
  readOnly?: boolean;
  theme?: string;
  className?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  language = 'python',
  onChange,
  height = '420px',
  readOnly = false,
  theme = 'vs-dark',
  className = '',
}) => {
  const handleEditorChange: OnChange = (val) => {
    onChange?.(val);
  };

  return (
    <div className={`relative w-full rounded-xl overflow-hidden border border-[#222228] bg-[#1E1E1E] ${className}`}>
      <Editor
        height={height}
        language={language}
        value={value}
        theme={theme}
        onChange={handleEditorChange}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: 'line',
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          lineDecorationsWidth: 10,
        }}
        loading={
          <div className="h-full w-full flex items-center justify-center text-xs font-mono text-[#8E8EA0] bg-[#0B0B0D]">
            Loading Monaco Sandbox...
          </div>
        }
      />
    </div>
  );
};

export default CodeEditor;
