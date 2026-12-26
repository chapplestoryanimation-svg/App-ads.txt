import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  Plus,
  Trash2,
} from 'lucide-react';

const DEFAULT_RECORD =
  'google.com, pub-7621652466727666, DIRECT, f08c47fec0942fa0';

interface ParsedEntry {
  lineNumber: number;
  raw: string;
  domain: string;
  publisherId: string;
  relationship: string;
  certAuthorityId: string;
  valid: boolean;
  error?: string;
}

function parseAppAdsLine(raw: string, lineNumber: number): ParsedEntry {
  const trimmed = raw.trim();
  const parts = trimmed.split(',').map((part) => part.trim());

  if (parts.length < 3 || parts.length > 4) {
    return {
      lineNumber,
      raw: trimmed,
      domain: parts[0] || '',
      publisherId: parts[1] || '',
      relationship: parts[2] || '',
      certAuthorityId: parts[3] || '',
      valid: false,
      error: 'Expected 3 or 4 comma-separated fields',
    };
  }

  const [domain, publisherId, relationship, certAuthorityId = ''] = parts;
  const domainValid = /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain);
  const relValid = relationship === 'DIRECT' || relationship === 'RESELLER';
  const pubValid = publisherId.length > 0 && !/\s/.test(publisherId);

  if (!domainValid) {
    return {
      lineNumber,
      raw: trimmed,
      domain,
      publisherId,
      relationship,
      certAuthorityId,
      valid: false,
      error: 'Invalid advertising system domain',
    };
  }

  if (!pubValid) {
    return {
      lineNumber,
      raw: trimmed,
      domain,
      publisherId,
      relationship,
      certAuthorityId,
      valid: false,
      error: 'Publisher account ID cannot be empty or contain spaces',
    };
  }

  if (!relValid) {
    return {
      lineNumber,
      raw: trimmed,
      domain,
      publisherId,
      relationship,
      certAuthorityId,
      valid: false,
      error: 'Relationship must be DIRECT or RESELLER',
    };
  }

  return {
    lineNumber,
    raw: trimmed,
    domain,
    publisherId,
    relationship,
    certAuthorityId,
    valid: true,
  };
}

export default function App() {
  const [content, setContent] = useState<string>(DEFAULT_RECORD);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [newLineInput, setNewLineInput] = useState<string>('');
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [githubUsername, setGithubUsername] = useState<string>(
    'chapplestoryanimation-svg'
  );

  const parsedEntries = useMemo(() => {
    return content
      .split(/\r?\n/)
      .map((line, index) => ({ line: line.trim(), lineNumber: index + 1 }))
      .filter((item) => item.line.length > 0 && !item.line.startsWith('#'))
      .map((item) => parseAppAdsLine(item.line, item.lineNumber));
  }, [content]);

  const invalidCount = parsedEntries.filter((entry) => !entry.valid).length;
  const isModified = content.trim() !== DEFAULT_RECORD;
  const cleanUsername = githubUsername
    .trim()
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/\.github\.io$/i, '')
    .replace(/[^a-z0-9-]/g, '');
  const githubRepoName = cleanUsername
    ? `${cleanUsername}.github.io`
    : 'username.github.io';
  const githubSiteUrl = `https://${githubRepoName}`;
  const githubAdsTxtUrl = `${githubSiteUrl}/app-ads.txt`;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  const handleDownload = () => {
    const fileBody = content.trimEnd() + '\n';
    const blob = new Blob([fileBody], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'app-ads.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddLine = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = newLineInput.trim();
    if (!cleaned) return;
    setContent((prev) => (prev.trim() ? `${prev.trim()}\n${cleaned}` : cleaned));
    setNewLineInput('');
  };

  const handleRemoveLine = (lineNumber: number) => {
    const lines = content.split(/\r?\n/);
    const updated = lines.filter((_, idx) => idx + 1 !== lineNumber).join('\n');
    setContent(updated);
  };

  const handleReset = () => {
    setContent(DEFAULT_RECORD);
    setNewLineInput('');
    setShowEditor(false);
  };

  const lines = content.split(/\r?\n/);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#preview"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            app-ads.txt
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#preview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              File Preview
            </a>
            <a
              href="#parsed"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Parsed Record
            </a>
            <a
              href="#publish"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              GitHub Steps
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download File</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        <section id="preview" className="max-w-5xl mx-auto px-6 pt-12 pb-10">
          <div className="max-w-2xl">
            <p className="text-sm text-slate-500 mb-3">
              <span>/app-ads.txt</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span>/public/app-ads.txt</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {parsedEntries.length}{' '}
                {parsedEntries.length === 1 ? 'record' : 'records'}
              </span>
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              Your app-ads.txt file is ready for GitHub
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              The exact Google AdMob authorized seller record has been saved to
              both the repository root and public directory so it serves cleanly
              at <span className="font-mono text-slate-900">/app-ads.txt</span>.
            </p>
          </div>

          <div className="mt-8 border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm text-slate-600 min-w-0">
                <span className="font-mono font-medium text-slate-900 truncate">
                  app-ads.txt
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  /
                </span>
                <span
                  className={
                    invalidCount === 0
                      ? 'text-emerald-700 font-medium whitespace-nowrap'
                      : 'text-amber-700 font-medium whitespace-nowrap'
                  }
                >
                  {parsedEntries.length === 0
                    ? 'Empty file'
                    : invalidCount === 0
                      ? 'Valid IAB format'
                      : `${invalidCount} syntax ${invalidCount === 1 ? 'issue' : 'issues'}`}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(content.trimEnd(), 'file')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'file' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEditor((open) => !open)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{showEditor ? 'Done Editing' : 'Edit'}</span>
                </button>

                <a
                  href="/app-ads.txt"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View Raw</span>
                </a>
              </div>
            </div>

            {showEditor ? (
              <div className="p-4 bg-white">
                <label
                  htmlFor="app-ads-textarea"
                  className="block text-xs font-medium text-slate-600 mb-2"
                >
                  Edit raw app-ads.txt lines (changes apply to Copy and Download
                  below)
                </label>
                <textarea
                  id="app-ads-textarea"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={Math.max(4, lines.length + 1)}
                  spellCheck={false}
                  className="w-full font-mono text-sm leading-relaxed text-slate-900 bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                />
                {isModified && (
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                      Preview modified from the saved repository file.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset to Saved</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto bg-slate-50">
                <table className="w-full font-mono text-sm">
                  <tbody>
                    {lines.map((line, index) => (
                      <tr key={`${index}-${line}`}>
                        <td className="w-12 select-none text-right pr-4 pl-4 py-3.5 text-slate-400 tabular-nums border-r border-slate-200 align-top">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3.5 text-slate-900 whitespace-pre select-all">
                          {line || ' '}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section
          id="parsed"
          className="max-w-5xl mx-auto px-6 py-10 border-t border-slate-200"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Parsed Records
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Each non-comment line is checked against the IAB Tech Lab
                app-ads.txt specification.
              </p>
            </div>
            {isModified && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restore Original</span>
              </button>
            )}
          </div>

          <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
            {parsedEntries.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-600">
                  No seller records in preview. Add a line below or restore the
                  original Google AdMob record.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restore Original Record</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-4 font-medium w-12">#</th>
                    <th className="py-2.5 px-4 font-medium">Domain</th>
                    <th className="py-2.5 px-4 font-medium">Publisher ID</th>
                    <th className="py-2.5 px-4 font-medium">Relationship</th>
                    <th className="py-2.5 px-4 font-medium">
                      Certification ID
                    </th>
                    <th className="py-2.5 px-4 font-medium">Validation</th>
                    <th className="py-2.5 px-4 font-medium w-12 text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {parsedEntries.map((entry) => (
                    <tr
                      key={`${entry.lineNumber}-${entry.raw}`}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">
                        {entry.lineNumber}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-900">
                        {entry.domain || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-900">
                        {entry.publisherId || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-900">
                        {entry.relationship || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {entry.certAuthorityId || '—'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {entry.valid ? (
                          <span className="text-emerald-700 font-medium">
                            Valid
                          </span>
                        ) : (
                          <span className="text-red-700 font-medium">
                            {entry.error}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveLine(entry.lineNumber)}
                          aria-label={`Remove line ${entry.lineNumber}`}
                          className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <form
            onSubmit={handleAddLine}
            className="mt-4 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newLineInput}
              onChange={(event) => setNewLineInput(event.target.value)}
              placeholder="Add another network line (e.g. domain.com, id, RESELLER)"
              aria-label="Add another app-ads.txt line"
              className="flex-1 px-3.5 py-2 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
            />
            <button
              type="submit"
              disabled={!newLineInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Record</span>
            </button>
          </form>
        </section>

        <section
          id="publish"
          className="max-w-5xl mx-auto px-6 py-10 border-t border-slate-200"
        >
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Publish on GitHub Pages
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Use the GitHub panel in chat to push this project to your
            repository, or add the file directly in three steps.
          </p>

          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            <li className="border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-900">
                01. Create root repository
              </p>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Push this project to a public GitHub repo named{' '}
                <span className="font-mono text-slate-900">
                  {githubRepoName}
                </span>{' '}
                so <span className="font-mono text-slate-900">app-ads.txt</span>{' '}
                sits at the root.
              </p>
            </li>
            <li className="border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-900">
                02. Enable GitHub Pages
              </p>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Open repository Settings → Pages, choose{' '}
                <span className="font-mono text-slate-900">GitHub Actions</span>{' '}
                (or <span className="font-mono text-slate-900">main</span> /{' '}
                <span className="font-mono text-slate-900">root</span>), then
                save.
              </p>
            </li>
            <li className="border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-900">
                03. Add to Play Console
              </p>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Paste{' '}
                <span className="font-mono text-slate-900">
                  {githubSiteUrl}
                </span>{' '}
                as your app website in Google Play Console and verify{' '}
                <span className="font-mono text-slate-900">/app-ads.txt</span>{' '}
                in AdMob.
              </p>
            </li>
          </ol>

          <div className="mt-8 border border-slate-200 rounded-xl overflow-hidden bg-white divide-y divide-slate-200">
            <div className="px-4 py-3.5 bg-slate-50">
              <label
                htmlFor="github-username-input"
                className="block text-xs font-medium text-slate-600 mb-1.5"
              >
                Your GitHub username
              </label>
              <input
                id="github-username-input"
                type="text"
                value={githubUsername}
                onChange={(event) => setGithubUsername(event.target.value)}
                placeholder="your-github-username"
                spellCheck={false}
                className="w-full sm:max-w-sm px-3 py-1.5 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              />
            </div>

            <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  GitHub repository name (must be public)
                </p>
                <p className="mt-0.5 text-sm font-mono text-slate-900 truncate">
                  {githubRepoName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(githubRepoName, 'repo')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'repo' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Repo Name</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Play Console website URL
                </p>
                <p className="mt-0.5 text-sm font-mono text-slate-900 truncate">
                  {githubSiteUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(githubSiteUrl, 'origin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'origin' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  AdMob app-ads.txt URL
                </p>
                <p className="mt-0.5 text-sm font-mono text-slate-900 truncate">
                  {githubAdsTxtUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(githubAdsTxtUrl, 'adsurl')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'adsurl' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Both <span className="font-mono text-slate-700">app-ads.txt</span>{' '}
            at the repository root and{' '}
            <span className="font-mono text-slate-700">.nojekyll</span> are
            included, plus a GitHub Pages workflow so{' '}
            <span className="font-mono text-slate-700">/app-ads.txt</span>{' '}
            returns the exact plain text record.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <span>app-ads.txt Publisher Host</span>
          <a
            href="/app-ads.txt"
            className="font-mono text-slate-700 hover:text-slate-900 transition-colors"
          >
            /app-ads.txt
          </a>
        </div>
      </footer>
    </div>
  );
}
