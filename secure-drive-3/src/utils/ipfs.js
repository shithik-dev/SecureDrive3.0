import { create } from 'ipfs-http-client';

const projectId = import.meta.env.VITE_IPFS_PROJECT_ID;
const projectSecret = import.meta.env.VITE_IPFS_PROJECT_SECRET;

const createAuthHeader = () => {
  if (!projectId || !projectSecret) return undefined;
  const credentials = `${projectId}:${projectSecret}`;
  if (typeof window === 'undefined') {
    if (typeof Buffer === 'function') {
      return `Basic ${Buffer.from(credentials).toString('base64')}`;
    }
    return undefined;
  }
  if (typeof btoa === 'function') {
    return `Basic ${btoa(credentials)}`;
  }
  return undefined;
};

const auth = createAuthHeader();

const client = create({
  host: import.meta.env.VITE_IPFS_HOST || 'ipfs.infura.io',
  port: Number(import.meta.env.VITE_IPFS_PORT || 5001),
  protocol: import.meta.env.VITE_IPFS_PROTOCOL || 'https',
  headers: auth
    ? {
        Authorization: auth,
      }
    : undefined,
});

export default client;

