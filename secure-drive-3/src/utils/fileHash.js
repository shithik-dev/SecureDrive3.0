export const calculateFileHash = async (file) => {
  if (!window.crypto?.subtle) {
    throw new Error('Secure hashing is not supported in this browser.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};

export default calculateFileHash;

