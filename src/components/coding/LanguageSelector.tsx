import React from 'react';
import {
  ChevronDown,
  Code,
} from 'lucide-react';

export interface LanguageOption {
  id: string;
  name: string;
  monacoLang: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { id: 'cpp', name: 'C++ 20', monacoLang: 'cpp' },
  { id: 'python', name: 'Python 3.12', monacoLang: 'python' },
  { id: 'java', name: 'Java 21', monacoLang: 'java' },
  { id: 'javascript', name: 'JavaScript (Node.js)', monacoLang: 'javascript' },
  { id: 'typescript', name: 'TypeScript', monacoLang: 'typescript' },
  { id: 'go', name: 'Go 1.22', monacoLang: 'go' },
];

export interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (langId: string) => void;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  className = '',
}) => {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <div className="absolute left-2.5 pointer-events-none text-primary-400">
        <Code className="w-3.5 h-3.5" />
      </div>

      <select
        value={selectedLanguage}
        onChange={(e) => onLanguageChange(e.target.value)}
        className="
          bg-[#111114] border border-[#222228] text-white text-xs font-mono font-medium rounded-lg
          pl-8 pr-8 py-1.5 appearance-none outline-none hover:border-[#2E2E38] focus:border-primary-500
          cursor-pointer transition-colors
        "
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id} className="bg-[#111114] text-white">
            {lang.name}
          </option>
        ))}
      </select>

      <ChevronDown className="w-3.5 h-3.5 text-[#636375] absolute right-2.5 pointer-events-none" />
    </div>
  );
};

export default LanguageSelector;
