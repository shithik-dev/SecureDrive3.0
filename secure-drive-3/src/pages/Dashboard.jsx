import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import apiClient from '../utils/apiClient.js';

const formatBytes = (bytes = 0) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
};

const formatRelativeTime = (isoString) => {
  if (!isoString) return 'Unknown';
  const date = new Date(isoString);
  const now = new Date();
  const diff = Math.abs(now - date);

  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString();
};

const Dashboard = () => {
  const { user, token } = useAuth();
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  useEffect(() => {
    if (!token) return;

    const fetchResources = async () => {
      setLoading(true);
      setError(null);
      try {
        const [foldersRes, filesRes] = await Promise.all([
          apiClient('/api/files/folders', { token }),
          apiClient('/api/files', { token }),
        ]);
        setFolders(foldersRes.folders || []);
        setFiles(filesRes.files || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
        setError(err?.payload?.message || err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, [token]);

  const totalStorage = useMemo(
    () => files.reduce((acc, file) => acc + (file.fileSize || 0), 0),
    [files],
  );

  const recentFiles = useMemo(() => files.slice(0, 5), [files]);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      setError('Folder name cannot be empty.');
      return;
    }

    setIsCreatingFolder(true);
    setError(null);
    try {
      const payload = await apiClient('/api/files/folders', {
        method: 'POST',
        body: { name: newFolderName },
        token,
      });

      setFolders((prev) => [payload.folder, ...prev]);
      setNewFolderName('');
    } catch (err) {
      setError(err?.payload?.message || err.message || 'Unable to create folder.');
    } finally {
      setIsCreatingFolder(false);
    }
  };

  return (
    <section className="space-y-10">
      <header className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-sd-dark via-slate-950 to-slate-900 p-10 shadow-2xl shadow-sd-primary/10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-500">Welcome back</p>
            <h1 className="text-3xl font-semibold text-white">
              {user?.name ? `${user.name.split(' ')[0]}'s Secure Drive` : 'Secure Drive Dashboard'}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              All your decentralized files, tokens, and cryptographic proofs in one place. Keep
              building with confidence—everything is anchored to IPFS and Ethereum.
            </p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-sd-secondary to-sd-primary px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl"
          >
            Upload Files
          </Link>
        </div>

        <dl className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-inner shadow-black/20">
            <dt className="text-xs uppercase tracking-wide text-slate-500">Folders</dt>
            <dd className="mt-2 text-2xl font-semibold text-white">{folders.length}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-inner shadow-black/20">
            <dt className="text-xs uppercase tracking-wide text-slate-500">Files</dt>
            <dd className="mt-2 text-2xl font-semibold text-white">{files.length}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-inner shadow-black/20">
            <dt className="text-xs uppercase tracking-wide text-slate-500">Stored Size</dt>
            <dd className="mt-2 text-2xl font-semibold text-white">{formatBytes(totalStorage)}</dd>
          </div>
        </dl>
      </header>

      <section className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Your Folders</h2>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
              Loading folders...
            </div>
          ) : folders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-sd-secondary/40 bg-sd-secondary/10 p-8 text-center shadow-inner shadow-sd-secondary/10">
              <p className="text-sm text-slate-400">
                No folders yet. Create one to start organizing your decentralized files.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {folders.map((folder) => {
                const fileCount = files.filter((file) =>
                  file.folder ? file.folder === folder._id : file.folderName === folder.name,
                ).length;
                return (
                  <div
                    key={folder._id}
                    className="group rounded-3xl border border-white/5 bg-slate-950/70 p-5 shadow-lg transition hover:-translate-y-1 hover:border-sd-secondary/60 hover:shadow-xl hover:shadow-sd-secondary/10"
                  >
                    <h3 className="text-lg font-semibold text-slate-100">{folder.name}</h3>
                    <p className="mt-2 text-xs text-slate-500">
                      Created {formatRelativeTime(folder.createdAt)}
                    </p>
                    <p className="mt-4 text-sm text-slate-300">
                      {fileCount} file{fileCount === 1 ? '' : 's'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-sd-secondary/10">
          <h2 className="text-lg font-semibold text-white">Create Folder</h2>
          <p className="text-sm text-slate-400">
            Keep workstreams separated and permissions simple. Folders are private to your account
            and sync across devices.
          </p>

          <div className="space-y-3">
            <input
              type="text"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              placeholder="e.g. Investor Docs"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50"
            />
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={isCreatingFolder}
              className="w-full rounded-xl bg-gradient-to-r from-sd-secondary to-sd-primary px-4 py-3 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-sd-secondary/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreatingFolder ? 'Creating...' : 'Create Folder'}
            </button>
          </div>

          {error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : (
            <p className="text-xs text-slate-500">
              Tip: name folders by teams, milestones, or clients to keep provenance clean.
            </p>
          )}
        </aside>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Files</h2>
          <Link to="/upload" className="text-xs font-semibold text-sd-secondary hover:text-sd-primary">
            Add more files →
          </Link>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
            Fetching your files...
          </div>
        ) : recentFiles.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-700/70 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
            Nothing uploaded yet. Head to the upload page to store your first encrypted file.
          </div>
        ) : (
          <div className="space-y-3">
            {recentFiles.map((file) => (
              <div
                key={file._id}
                className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-slate-950/70 px-5 py-4 shadow-inner shadow-black/20 transition hover:-translate-y-1 hover:border-sd-secondary/60 hover:bg-slate-900/80 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-slate-100">{file.fileName}</p>
                  <p className="text-xs text-slate-500">
                    {file.folderName} • {formatRelativeTime(file.createdAt)} • {formatBytes(file.fileSize)}
                  </p>
                </div>
                {file.blockchainTxHash ? (
                  <a
                    href={`https://etherscan.io/tx/${file.blockchainTxHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center text-xs font-semibold text-sd-secondary hover:text-sd-primary"
                  >
                    View on explorer
                  </a>
                ) : (
                  <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400">
                    Awaiting on-chain proof
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
};

export default Dashboard;

