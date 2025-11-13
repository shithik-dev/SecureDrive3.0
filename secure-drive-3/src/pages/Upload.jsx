import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import apiClient from '../utils/apiClient.js';
import { calculateFileHash } from '../utils/fileHash.js';
import ipfsClient from '../utils/ipfs.js';

const Upload = () => {
  const { token } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [selectedFolderName, setSelectedFolderName] = useState('');
  const [folders, setFolders] = useState([]);
  const [isFetchingFolders, setIsFetchingFolders] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [blockchainTxHash, setBlockchainTxHash] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [isUploadingToIpfs, setIsUploadingToIpfs] = useState(false);

  const hasFolders = folders.length > 0;

  const defaultFolderOption = useMemo(
    () =>
      hasFolders
        ? null
        : {
            _id: 'default',
            name: 'General',
          },
    [hasFolders],
  );

  const effectiveFolders = useMemo(() => {
    if (hasFolders) {
      return folders;
    }
    return defaultFolderOption ? [defaultFolderOption] : [];
  }, [folders, hasFolders, defaultFolderOption]);

  useEffect(() => {
    if (!token) {
      setFolders([]);
      return;
    }

    const fetchFolders = async () => {
      setIsFetchingFolders(true);
      try {
        const payload = await apiClient('/api/files/folders', { token });
        setFolders(payload.folders || []);
        if ((payload.folders || []).length > 0) {
          const firstFolder = payload.folders[0];
          setSelectedFolderId(firstFolder._id);
          setSelectedFolderName(firstFolder.name);
        } else {
          setSelectedFolderId(defaultFolderOption?._id ?? null);
          setSelectedFolderName(defaultFolderOption?.name ?? '');
        }
      } catch (error) {
        console.error('Failed to load folders', error);
        setStatusMessage({
          type: 'error',
          text: 'Unable to load folders. Please try again later.',
        });
      } finally {
        setIsFetchingFolders(false);
      }
    };

    fetchFolders();
  }, [token, defaultFolderOption]);

  const handleFolderSelect = (event) => {
    const folderId = event.target.value;
    const folder = effectiveFolders.find((item) => item._id === folderId);
    setSelectedFolderId(folder?._id ?? null);
    setSelectedFolderName(folder?.name ?? '');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setStatusMessage({
        type: 'error',
        text: 'Select a file before uploading.',
      });
      return;
    }
    void submitFileMetadata();
  };

  const handleCreateFolder = async () => {
    if (!token) {
      setStatusMessage({
        type: 'error',
        text: 'Please sign in before managing folders.',
      });
      return;
    }

    if (!newFolderName.trim()) {
      setStatusMessage({ type: 'error', text: 'Folder name cannot be empty.' });
      return;
    }

    setIsCreatingFolder(true);
    setStatusMessage(null);
    try {
      const payload = await apiClient('/api/files/folders', {
        method: 'POST',
        body: { name: newFolderName },
        token,
      });

      setFolders((prev) => [payload.folder, ...prev]);
      setSelectedFolderId(payload.folder._id);
      setSelectedFolderName(payload.folder.name);
      setNewFolderName('');
      setStatusMessage({
        type: 'success',
        text: `Folder "${payload.folder.name}" created.`,
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text:
          error?.payload?.message || error.message || 'Failed to create folder. Please retry.',
      });
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const submitFileMetadata = async () => {
    if (!token) {
      setStatusMessage({ type: 'error', text: 'Please sign in before uploading.' });
      return;
    }

    setIsSubmitting(true);
    setIsUploadingToIpfs(true);
    setStatusMessage(null);

    try {
      const fileHash = await calculateFileHash(selectedFile);
      const added = await ipfsClient.add(selectedFile, {
        progress: (uploaded) => {
          setStatusMessage({
            type: 'info',
            text: `Uploading to IPFS... ${(uploaded / (selectedFile.size || 1) * 100).toFixed(0)}%`,
          });
        },
      });

      setStatusMessage({
        type: 'info',
        text: 'Pinning metadata. Finalizing...',
      });

      const payload = await apiClient('/api/files/upload', {
        method: 'POST',
        body: {
          fileHash,
          ipfsHash: added.path,
          fileName: selectedFile.name,
          folderName: selectedFolderName || 'General',
          folderId: selectedFolderId !== 'default' ? selectedFolderId : null,
          fileType: selectedFile.type,
          fileSize: selectedFile.size,
          blockchainTxHash: blockchainTxHash || null,
        },
        token,
      });

      setSelectedFile(null);
      setBlockchainTxHash('');
      setStatusMessage({
        type: 'success',
        text: `File pinned to IPFS.`,
        link: `https://ipfs.io/ipfs/${added.path}`,
        linkLabel: 'Open on IPFS ↗',
      });
      try {
        const foldersRes = await apiClient('/api/files/folders', { token });
        const fetchedFolders = foldersRes.folders || [];
        setFolders(fetchedFolders);

        if (payload.file.folder) {
          const matched = fetchedFolders.find((folder) => folder._id === payload.file.folder);
          setSelectedFolderId(matched?._id ?? null);
          setSelectedFolderName(matched?.name ?? selectedFolderName);
        }
      } catch (fetchError) {
        console.error('Unable to refresh folders after upload', fetchError);
      }
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text:
          error?.payload?.message ||
          error.message ||
          'Failed to save file metadata. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
      setIsUploadingToIpfs(false);
    }
  };

  return (
    <section className="space-y-10">
      <header className="rounded-3xl border border-white/10 bg-gradient-to-br from-sd-dark to-slate-900/80 p-10 shadow-2xl shadow-sd-secondary/10">
        <h1 className="text-3xl font-semibold text-white">Upload Files</h1>
        <p className="mt-2 text-sm text-slate-400">
          Seamlessly pin files to IPFS and capture proofs on-chain. Organize everything inside
          folders that belong only to you.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-xl shadow-sd-secondary/15"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="file" className="block text-sm font-medium text-slate-200">
                Select file
              </label>
              <label
                htmlFor="file"
                className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-700/80 bg-slate-900/60 px-4 py-10 text-center transition hover:border-sd-secondary/80 hover:bg-slate-900/80"
              >
                <span className="text-sm font-medium text-slate-300">
                  {selectedFile ? selectedFile.name : 'Click to browse or drag & drop'}
                </span>
                <span className="text-xs text-slate-500">
                  Supports any file type. Size is stored for auditing.
                </span>
                <input
                  id="file"
                  name="file"
                  type="file"
                  className="hidden"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div>
              <label htmlFor="folder" className="block text-sm font-medium text-slate-200">
                Destination folder
              </label>
              <select
                id="folder"
                name="folder"
                disabled={isFetchingFolders || !effectiveFolders.length}
                value={selectedFolderId ?? ''}
                onChange={handleFolderSelect}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50 disabled:cursor-not-allowed disabled:bg-slate-800/60"
              >
                {effectiveFolders.length === 0 ? (
                  <option value="">No folders available</option>
                ) : (
                  effectiveFolders.map((folder) => (
                    <option key={folder._id} value={folder._id}>
                      {folder.name}
                    </option>
                  ))
                )}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                {isFetchingFolders
                  ? 'Loading folders...'
                  : 'Choose where this file should live. Create folders on the right.'}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="blockchainTxHash"
              className="block text-sm font-medium text-slate-200"
            >
              Blockchain transaction hash (optional)
            </label>
            <input
              id="blockchainTxHash"
              name="blockchainTxHash"
              type="text"
              value={blockchainTxHash}
              onChange={(event) => setBlockchainTxHash(event.target.value)}
              placeholder="0x..."
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50"
            />
            <p className="mt-1 text-xs text-slate-500">
              Store the transaction hash after you anchor metadata on Ethereum.
            </p>
          </div>

          {statusMessage ? (
            <div
              className={`rounded-lg border px-4 py-3 text-sm ${
                statusMessage.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : statusMessage.type === 'info'
                  ? 'border-sd-secondary/40 bg-sd-secondary/10 text-sd-secondary'
                  : 'border-red-500/40 bg-red-500/10 text-red-200'
              }`}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <span>{statusMessage.text}</span>
                {statusMessage.link ? (
                  <a
                    href={statusMessage.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-sd-secondary hover:text-sd-primary"
                  >
                    {statusMessage.linkLabel || 'View'}
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-sd-secondary to-sd-primary px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!selectedFile || isSubmitting || isUploadingToIpfs}
          >
            {isUploadingToIpfs
              ? 'Uploading to IPFS...'
              : isSubmitting
              ? 'Saving Metadata...'
              : 'Upload to Secure Drive'}
          </button>
        </form>

        <aside className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-sd-secondary/12">
          <h2 className="text-lg font-semibold text-white">Create a new folder</h2>
          <p className="text-sm text-slate-400">
            Build tidy collections for personal, shared, and project files. Folders belong to your
            account, so only you will see what you organize here.
          </p>

          <div className="space-y-3">
            <input
              type="text"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              placeholder="e.g. Research Docs"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50"
            />
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={isCreatingFolder}
              className="w-full rounded-xl border border-sd-secondary/40 bg-sd-secondary/20 px-4 py-3 text-sm font-semibold text-sd-secondary transition hover:bg-sd-secondary/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreatingFolder ? 'Creating...' : 'Add Folder'}
            </button>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 shadow-inner shadow-black/20">
            <div className="border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your folders
            </div>
            <ul className="max-h-48 space-y-1 overflow-y-auto px-4 py-3 text-sm text-slate-300">
              {effectiveFolders.length === 0 ? (
                <li className="text-xs text-slate-500">No folders yet. Create one above.</li>
              ) : (
                effectiveFolders.map((folder) => (
                  <li
                    key={folder._id}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 ${
                      selectedFolderId === folder._id
                        ? 'bg-sd-secondary/20 text-sd-secondary'
                        : 'hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{folder.name}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Upload;

