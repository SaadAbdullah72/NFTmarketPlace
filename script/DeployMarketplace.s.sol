// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../contracts/Marketplace.sol";
import "../contracts/Auction.sol";

contract DeployMarketplace is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        Marketplace marketplace = new Marketplace();
        Auction auction = new Auction();

        vm.stopBroadcast();

        // Print deployed addresses for the frontend to use
        console.log("Marketplace deployed to:", address(marketplace));
        console.log("Auction deployed to:", address(auction));
    }
}
