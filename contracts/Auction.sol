// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Auction is ReentrancyGuard {
    uint256 public constant FEE_PERCENT = 25; // 2.5%

    struct AuctionItem {
        address seller;
        uint256 minBidIncrement;
        uint256 endTime;
        address highestBidder;
        uint256 highestBid;
        bool finalized;
    }

    mapping(address => mapping(uint256 => AuctionItem)) public auctions;

    event AuctionCreated(address indexed seller, address indexed nftAddress, uint256 indexed tokenId, uint256 startingBid, uint256 minBidIncrement, uint256 endTime);
    event BidPlaced(address indexed bidder, address indexed nftAddress, uint256 indexed tokenId, uint256 amount);
    event AuctionCanceled(address indexed seller, address indexed nftAddress, uint256 indexed tokenId);
    event AuctionFinalized(address indexed winner, address indexed nftAddress, uint256 indexed tokenId, uint256 amount);

    function createAuction(
        address nftAddress,
        uint256 tokenId,
        uint256 startingBid,
        uint256 minBidIncrement,
        uint256 duration
    ) external {
        IERC721 nft = IERC721(nftAddress);
        require(nft.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(nft.isApprovedForAll(msg.sender, address(this)) || nft.getApproved(tokenId) == address(this), "Not approved");
        require(duration > 0, "Duration > 0 required");

        auctions[nftAddress][tokenId] = AuctionItem({
            seller: msg.sender,
            minBidIncrement: minBidIncrement,
            endTime: block.timestamp + duration,
            highestBidder: address(0),
            highestBid: startingBid,
            finalized: false
        });

        emit AuctionCreated(msg.sender, nftAddress, tokenId, startingBid, minBidIncrement, block.timestamp + duration);
    }

    function placeBid(address nftAddress, uint256 tokenId) external payable nonReentrant {
        AuctionItem storage auction = auctions[nftAddress][tokenId];
        require(block.timestamp < auction.endTime, "Auction ended");
        require(!auction.finalized, "Auction finalized");
        require(msg.value >= auction.highestBid + auction.minBidIncrement, "Bid too low");

        if (auction.highestBidder != address(0)) {
            // Refund previous highest bidder
            payable(auction.highestBidder).transfer(auction.highestBid);
        }

        auction.highestBidder = msg.sender;
        auction.highestBid = msg.value;

        emit BidPlaced(msg.sender, nftAddress, tokenId, msg.value);
    }

    function cancelAuction(address nftAddress, uint256 tokenId) external {
        AuctionItem storage auction = auctions[nftAddress][tokenId];
        require(msg.sender == auction.seller, "Not seller");
        require(block.timestamp < auction.endTime, "Auction ended");
        require(auction.highestBidder == address(0), "Bids placed");
        
        delete auctions[nftAddress][tokenId];
        emit AuctionCanceled(msg.sender, nftAddress, tokenId);
    }

    function finalizeAuction(address nftAddress, uint256 tokenId) external nonReentrant {
        AuctionItem storage auction = auctions[nftAddress][tokenId];
        require(block.timestamp >= auction.endTime, "Auction not ended");
        require(!auction.finalized, "Already finalized");

        auction.finalized = true;

        if (auction.highestBidder != address(0)) {
            uint256 fee = (auction.highestBid * FEE_PERCENT) / 1000;
            uint256 sellerProceeds = auction.highestBid - fee;

            IERC721(nftAddress).safeTransferFrom(auction.seller, auction.highestBidder, tokenId);

            payable(address(this)).transfer(fee);
            payable(auction.seller).transfer(sellerProceeds);

            emit AuctionFinalized(auction.highestBidder, nftAddress, tokenId, auction.highestBid);
        } else {
            // No bids, do nothing, auction just closes
        }
    }
}
