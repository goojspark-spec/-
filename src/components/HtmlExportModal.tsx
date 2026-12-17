import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import {
  generateFirebaseStandaloneHtml,
  generateStandaloneHtml,
} from '../utils/standaloneHtmlGenerator';

interface HtmlExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HtmlExportModal: React.FC<HtmlExportModalProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'firebase' | 'local'>('firebase');
  const [copied, setCopied] = useState(false);

  const htmlCode = useMemo(() => {
    if (!isOpen) return '';
    return mode === 'firebase'
      ? generateFirebaseStandaloneHtml()
      : generateStandaloneHtml();
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="html-export-title"
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-blue-700 shrink-0" />
            <div>
              <h2 id="html-export-title" className="text-base font-semibold text-slate-900">
                GitHub 업로드용 빌드 없는 단일 index.html
              </h2>
              <p className="text-xs text-slate-500">
                npm build 없이 GitHub 저장소 및 GitHub Pages에 바로 올릴 수 있는 단일 index.html 파일입니다.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('firebase')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'firebase'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              부서원 실시간 공유용 (Firebase 연동)
            </button>
            <button
              type="button"
              onClick={() => setMode('local')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'local'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              오프라인·단독 테스트용 (브라우저 저장)
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 space-y-1.5">
            {mode === 'firebase' ? (
              <>
                <p className="font-semibold text-slate-900">부서원 실시간 공유용 안내</p>
                <p>
                  · CDN ES 모듈로 Firebase가 내장되어 있어 빌드 없이 GitHub Pages에 올리기만 하면 여러 부서원이 실시간으로 같은 예약 현황을 공유합니다.
                </p>
                <p className="text-rose-700 font-medium">
                  · GitHub Pages 배포 시 Firebase Console &gt; Authentication &gt; Settings &gt; Authorized domains에 내 GitHub Pages 도메인(예: username.github.io)을 추가해야 Google 로그인이 동작합니다.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-slate-900">단독 테스트용 안내</p>
                <p>
                  · 로그인 없이 바로 열리지만, 예약 내역이 각 사용자의 브라우저(localStorage)에만 저장되어 다른 부서원 PC와 공유되지 않습니다.
                </p>
              </>
            )}
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-950">
            <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span className="font-mono">index.html</span>
              <span className="tabular-nums text-slate-400">
                {htmlCode.split('\n').length}줄
              </span>
            </div>
            <pre className="p-4 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-64 leading-relaxed">
              {htmlCode.slice(0, 2200)}
              {'\n... (전체 코드는 다운로드 또는 복사로 확인하세요)'}
            </pre>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-2.5 bg-slate-50">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '복사됨' : '전체 코드 복사'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            index.html 다운로드
          </button>
        </div>
      </div>
    </div>
  );
};
