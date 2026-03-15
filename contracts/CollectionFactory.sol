// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./NFTCollection.sol";

contract CollectionFactory {
    // Array to keep track of all deployed collections
    address[] public allCollections;

    // Mapping from owner to their deployed collections
    mapping(address => address[]) public userCollections;

    event CollectionCreated(address indexed owner, address indexed collectionAddress, string name, string symbol);

    function createCollection(
        string memory name,
        string memory symbol,
        uint96 defaultRoyaltyFraction
    ) external returns (address) {
        NFTCollection newCollection = new NFTCollection(name, symbol, msg.sender, defaultRoyaltyFraction);
        address collectionAddress = address(newCollection);

        allCollections.push(collectionAddress);
        userCollections[msg.sender].push(collectionAddress);

        emit CollectionCreated(msg.sender, collectionAddress, name, symbol);

        return collectionAddress;
    }

    function getCollections(address owner) external view returns (address[] memory) {
        return userCollections[owner];
    }

    function getAllCollections() external view returns (address[] memory) {
        return allCollections;
    }
}
