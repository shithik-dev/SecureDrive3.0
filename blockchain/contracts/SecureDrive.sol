// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SecureDrive {
    struct File {
        string fileHash;
        string fileName;
        string folderName;
        address uploader;
        string ipfsHash;
        string blockchainTxHash;
        uint256 timestamp;
    }

    File[] private files;

    event FileUploaded(
        string indexed fileHash,
        string fileName,
        string folderName,
        address indexed uploader,
        string ipfsHash,
        string blockchainTxHash,
        uint256 timestamp
    );

    function uploadFile(
        string memory _fileHash,
        string memory _fileName,
        string memory _folderName,
        string memory _ipfsHash,
        string memory _blockchainTxHash
    ) public {
        File memory file = File({
            fileHash: _fileHash,
            fileName: _fileName,
            folderName: _folderName,
            uploader: msg.sender,
            ipfsHash: _ipfsHash,
            blockchainTxHash: _blockchainTxHash,
            timestamp: block.timestamp
        });
        files.push(file);
        emit FileUploaded(
            _fileHash,
            _fileName,
            _folderName,
            msg.sender,
            _ipfsHash,
            _blockchainTxHash,
            block.timestamp
        );
    }

    function getAllFiles() public view returns (File[] memory) {
        return files;
    }

    function totalFiles() public view returns (uint256) {
        return files.length;
    }
}

