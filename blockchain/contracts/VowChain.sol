
 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract VowChain {

    struct Document {
        bytes32 hash;
        address registeredBy;
        uint256 timestamp;
    }

    mapping(bytes32 => Document) private documents;

    event DocumentRegistered(
        bytes32 indexed hash,
        address indexed registeredBy,
        uint256 timestamp
    );

    function registerDocument(bytes32 _hash) public {

        require(
            _hash != bytes32(0),
            "Invalid document hash"
        );

        require(
            documents[_hash].registeredBy == address(0),
            "Document already registered"
        );

        documents[_hash] = Document({
            hash: _hash,
            registeredBy: msg.sender,
            timestamp: block.timestamp
        });

        emit DocumentRegistered(
            _hash,
            msg.sender,
            block.timestamp
        );
    }

    function isRegistered(bytes32 _hash) public view returns (bool) {
        return documents[_hash].registeredBy != address(0);
    }

    function getDocument(bytes32 _hash)
        public
        view
        returns (Document memory)
    {
        require(
            documents[_hash].registeredBy != address(0),
            "Document not found"
        );

        return documents[_hash];
    }


}
