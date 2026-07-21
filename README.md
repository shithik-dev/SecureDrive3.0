# 🔐 Secure Drive 3.0

A decentralized file storage platform that enables users to securely upload, store, verify, and manage files using **Blockchain** and **IPFS**. Secure Drive 3.0 eliminates dependence on centralized cloud storage by ensuring data integrity, transparency, and ownership through Ethereum smart contracts.

## 📖 Overview

Secure Drive 3.0 combines decentralized technologies with a modern web application to provide secure file storage. Files are stored on the InterPlanetary File System (IPFS), while file metadata and ownership details are securely recorded on the Ethereum blockchain.

Users authenticate using MetaMask, upload files to IPFS, and store the corresponding IPFS hash on the blockchain. Since the blockchain stores immutable records, file tampering can be easily detected by comparing hashes.

---

## ✨ Features

- 🔐 MetaMask wallet authentication
- 📁 Secure file upload
- 🌐 Decentralized storage using IPFS
- ⛓️ Ethereum smart contract integration
- 📄 Store file metadata on blockchain
- 👤 User-specific file management
- 🔍 File integrity verification
- 📥 Download files from IPFS
- 🗑️ Delete file metadata
- 📱 Responsive user interface

---

## 🛠️ Tech Stack

### Frontend
- React.js (Vite)
- HTML5
- CSS3
- JavaScript
- Bootstrap 5

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Blockchain
- Solidity
- Ethereum
- Truffle Suite
- Ganache
- Web3.js
- MetaMask

### Decentralized Storage
- IPFS
- Pinata (IPFS Gateway)

---

## 🏗️ Architecture

```
                 +------------------+
                 |      User        |
                 +---------+--------+
                           |
                           |
                    React Frontend
                           |
         +-----------------+----------------+
         |                                  |
         |                                  |
   MetaMask Wallet                    Express API
         |                                  |
 Ethereum Blockchain                  MongoDB Atlas
         |
 Smart Contract
         |
         |
       IPFS
(File Storage Network)
```

---

## 📂 Project Structure

```
SecureDrive3.0/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── contracts/
│   ├── SecureDrive.sol
│   └── Migrations.sol
│
├── migrations/
├── test/
├── truffle-config.js
└── README.md
```

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/SecureDrive3.0.git

cd SecureDrive3.0
```

---

### 2. Install Client

```bash
cd client

npm install
```

---

### 3. Install Server

```bash
cd ../server

npm install
```

---

### 4. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection

JWT_SECRET=your_secret_key

PINATA_API_KEY=your_pinata_api_key

PINATA_SECRET_API_KEY=your_pinata_secret
```

---

### 5. Start Ganache

Run Ganache Desktop and ensure it is running on:

```
http://127.0.0.1:7545
```

---

### 6. Deploy Smart Contract

```bash
truffle migrate --reset
```

---

### 7. Run Backend

```bash
npm start
```

---

### 8. Run Frontend

```bash
npm run dev
```

---

## 🚀 Usage

1. Connect MetaMask wallet.
2. Register/Login.
3. Upload a file.
4. File is stored on IPFS.
5. IPFS hash is stored on Ethereum blockchain.
6. View uploaded files.
7. Download files securely.
8. Verify file integrity using blockchain hash.

---

## 🔄 Workflow

```
User
   │
   ▼
Connect MetaMask
   │
   ▼
Upload File
   │
   ▼
Store File in IPFS
   │
   ▼
Receive IPFS Hash
   │
   ▼
Save Hash in Smart Contract
   │
   ▼
Store Metadata in MongoDB
   │
   ▼
View / Verify / Download
```

---

## 🔐 Security Features

- Ethereum wallet authentication
- Immutable blockchain records
- IPFS content-addressable storage
- Hash-based file verification
- JWT-protected backend APIs
- Secure MongoDB connection
- Role-based access support (optional)

---

## 📸 Screenshots

Add screenshots here.

```
Home Page

Login

Dashboard

Upload File

File List

MetaMask Connection
```

---

## 📈 Future Enhancements

- File sharing with permissions
- Folder management
- Multi-user collaboration
- Email notifications
- File version history
- AES encryption before upload
- Multi-chain support
- Mobile application
- Drag-and-drop uploads

---

## 🧪 Testing

Run smart contract tests:

```bash
truffle test
```

Run frontend:

```bash
npm run dev
```

Run backend:

```bash
npm start
```

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/new-feature
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push to GitHub.

```bash
git push origin feature/new-feature
```

5. Create a Pull Request.

---


---

## ⭐ If you found this project useful, please give it a Star!
