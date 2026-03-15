// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Marketplace is ReentrancyGuard {
    uint256 public constant FEE_PERCENT = 25; // 2.5% fee

    struct Listing {
        address seller;
        uint256 price;
    }

    // nftAddress => tokenId => Listing
    mapping(address => mapping(uint256 => Listing)) public listings;

    event ItemListed(
        address indexed seller,
        address indexed nftAddress,
        uint256 indexed tokenId,
        uint256 price
    );
    event ItemSold(
        address indexed buyer,
        address indexed nftAddress,
        uint256 indexed tokenId,
        uint256 price
    );
    event ItemCanceled(
        address indexed seller,
        address indexed nftAddress,
        uint256 indexed tokenId
    );

    function listItem(address nftAddress, uint256 tokenId, uint256 price) external {
        require(price > 0, "Price must be > 0");
        IERC721 nft = IERC721(nftAddress);
        require(nft.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(nft.isApprovedForAll(msg.sender, address(this)) || nft.getApproved(tokenId) == address(this), "Not approved");

        listings[nftAddress][tokenId] = Listing(msg.sender, price);
        emit ItemListed(msg.sender, nftAddress, tokenId, price);
    }

    function cancelListing(address nftAddress, uint256 tokenId) external {
        Listing storage listing = listings[nftAddress][tokenId];
        require(listing.seller == msg.sender, "Not the seller");
        delete listings[nftAddress][tokenId];
        emit ItemCanceled(msg.sender, nftAddress, tokenId);
    }

    function buyItem(address nftAddress, uint256 tokenId) external payable nonReentrant {
        Listing storage listing = listings[nftAddress][tokenId];
        require(listing.price > 0, "Item not listed");
        require(msg.value == listing.price, "Price mismatch");

        uint256 fee = (listing.price * FEE_PERCENT) / 1000;
        uint256 sellerProceeds = listing.price - fee;
        address seller = listing.seller;

        delete listings[nftAddress][tokenId];

        IERC721(nftAddress).safeTransferFrom(seller, msg.sender, tokenId);

        (bool successFee, ) = payable(address(this)).call{value: fee}("");
        require(successFee, "Fee transfer failed");

        (bool successProceeds, ) = payable(seller).call{value: sellerProceeds}("");
        require(successProceeds, "Seller pay failed");

        emit ItemSold(msg.sender, nftAddress, tokenId, listing.price);
    }
}
