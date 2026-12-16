import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import {
  STORAGE_KEY,
  exportWorkspaceToFile,
  validateWorkspacePayload,
} from '../lib/storage';
import type { WorkspaceState } from '../types/workspace';

interface VaultViewProps {
  workspace: WorkspaceState;
  onImportWorkspace: (incoming: WorkspaceState, mode: 'merge' | 'replace') => void;
  onToggleDemoData: () => void;
  onResetAll: () => void;
}

export function VaultView({
  workspace,
  onImportWorkspace,
  onToggleDemoData,
  onResetAll,
}: VaultViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [rawJsonInput, setRawJsonInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const applyRawJson = (rawText: string) => {
    try {
      const parsed = JSON.parse(rawText) as unknown;
      const validated = validateWorkspacePayload(parsed);
      if (!validated.ok) {
        setFeedback({ type: 'error', message: validated.error });
        return;
      }
      onImportWorkspace(validated.data, importMode);
      const importedAssigned = validated.data.agenticles.filter((a) => a.assigned).length;
      setFeedback({
        type: 'success',
        message: `Imported ${validated.data.projects.length} projects, ${validated.data.contentDrafts.length} drafts, ${validated.data.planitGuides.length} PLANIT guides, and ${validated.data.agenticles.length} Agenticle slots (${importedAssigned} assigned · ${importMode} mode).`,
      });
      setRawJsonInput('');
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not parse JSON. Check syntax and confirm it is a valid workspace export.',
      });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyRawJson(reader.result);
      }
    };
    reader.onerror = () => {
      setFeedback({ type: 'error', message: 'Failed to read the selected file.' });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(workspace, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setFeedback({ type: 'error', message: 'Clipboard copy is blocked in this browser context.' });
    }
  };

  const assignedAgenticleCount = workspace.agenticles.filter((a) => a.assigned).length;

  return (
    <div className="space-y-8">
      <header className="border-b border-[#232A3B] pb-6">
        <p className="text-xs font-medium text-cyan-400">
          Zero-Tracking Portability · Schema v{workspace.schemaVersion}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold text-[#F1F5F9]">
          Local JSON Vault
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#94A3B8]">
          Export your entire local workspace (including all 27 Agenticle roster slots) to archive
          on your own Dragon9 storage, or import a saved JSON backup with schema validation.
        </p>
      </header>

      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-500/40 bg-red-500/10 text-red-200'
              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Export Panel */}
        <section
          aria-labelledby="vault-export-heading"
          className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 space-y-5"
        >
          <div>
            <h2 id="vault-export-heading" className="text-base font-semibold text-[#F1F5F9]">
              Export Local Snapshot
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Storage key: <code className="font-mono text-[#CBD5E1]">{STORAGE_KEY}</code> · Last
              updated {new Date(workspace.updatedAt).toLocaleString()}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#232A3B] bg-[#090B10] p-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-[#94A3B8]">Projects</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]">
                {workspace.projects.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94A3B8]">Drafts</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]">
                {workspace.contentDrafts.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94A3B8]">PLANIT Guides</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]">
                {workspace.planitGuides.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94A3B8]">Agenticles</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-cyan-300">
                {assignedAgenticleCount}/{workspace.agenticles.length}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => exportWorkspaceToFile(workspace)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#090B10] hover:bg-cyan-300 whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Download JSON Backup</span>
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#232A3B] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
            >
              {copiedJson ? (
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copiedJson ? 'Copied JSON' : 'Copy JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-xs font-medium text-[#94A3B8] hover:bg-[#171C28] hover:text-[#F1F5F9] whitespace-nowrap"
            >
              {showPreview ? 'Hide Raw Preview' : 'Inspect Raw JSON'}
            </button>
          </div>

          {showPreview ? (
            <pre className="max-h-72 overflow-auto rounded-lg border border-[#232A3B] bg-[#090B10] p-4 font-mono text-xs leading-relaxed text-[#CBD5E1]">
              {JSON.stringify(workspace, null, 2)}
            </pre>
          ) : null}
        </section>

        {/* Import Panel */}
        <section
          aria-labelledby="vault-import-heading"
          className="rounded-xl border border-[#232A3B] bg-[#11151E] p-6 space-y-5"
        >
          <div>
            <h2 id="vault-import-heading" className="text-base font-semibold text-[#F1F5F9]">
              Import Workspace JSON
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Validates <code className="font-mono">schemaVersion: 1</code> before applying changes.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Import merge strategy"
            className="inline-flex items-center gap-1 rounded-lg border border-[#232A3B] bg-[#090B10] p-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={importMode === 'merge'}
              onClick={() => setImportMode('merge')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                importMode === 'merge'
                  ? 'bg-[#171C28] text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              Merge by ID
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={importMode === 'replace'}
              onClick={() => setImportMode('replace')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap ${
                importMode === 'replace'
                  ? 'bg-[#171C28] text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              Replace Entire Workspace
            </button>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              id="vault-file-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#334155] bg-[#090B10] px-4 py-3 text-sm font-medium text-[#CBD5E1] hover:border-cyan-400/60 hover:text-[#F1F5F9]"
            >
              <Upload className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>Choose JSON File to Import</span>
            </button>
          </div>

          <div className="space-y-2">
            <label htmlFor="vault-paste-json" className="block text-xs font-medium text-[#CBD5E1]">
              Or Paste Raw JSON Snapshot
            </label>
            <textarea
              id="vault-paste-json"
              rows={5}
              value={rawJsonInput}
              onChange={(e) => setRawJsonInput(e.target.value)}
              placeholder='{"schemaVersion": 1, "projects": [], "contentDrafts": [], "planitGuides": []}'
              className="w-full rounded-lg border border-[#232A3B] bg-[#090B10] px-3.5 py-2.5 font-mono text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={!rawJsonInput.trim()}
              onClick={() => applyRawJson(rawJsonInput)}
              className="min-h-[40px] rounded-lg border border-[#232A3B] bg-[#171C28] px-4 py-2 text-xs font-semibold text-[#F1F5F9] hover:bg-[#1E2536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Validate &amp; Import Pasted JSON
            </button>
          </div>
        </section>
      </div>

      {/* Demo Data & Reset Controls */}
      <section
        aria-labelledby="vault-maintenance-heading"
        className="flex flex-col justify-between gap-4 rounded-xl border border-[#232A3B] bg-[#11151E] p-6 sm:flex-row sm:items-center"
      >
        <div>
          <h2 id="vault-maintenance-heading" className="text-base font-semibold text-[#F1F5F9]">
            Workspace Maintenance
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Toggle clearly tagged sample demo entries or wipe all local browser records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleDemoData}
            className="min-h-[40px] rounded-lg border border-[#232A3B] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#171C28] whitespace-nowrap"
          >
            {workspace.demoModeActive ? 'Clear Sample Demo Data' : 'Load Sample Demo Data'}
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-200 hover:bg-red-500/20 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All Local Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setFeedback({
                    type: 'success',
                    message: 'Local workspace cleared to empty state.',
                  });
                }}
                className="min-h-[40px] rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 whitespace-nowrap"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg border border-[#232A3B] px-3 py-2 text-xs text-[#94A3B8] hover:bg-[#171C28]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
