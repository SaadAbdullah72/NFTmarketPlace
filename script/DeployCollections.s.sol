// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../contracts/CollectionFactory.sol";

contract DeployCollections is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        CollectionFactory factory = new CollectionFactory();

        vm.stopBroadcast();

        console.log("CollectionFactory deployed to:", address(factory));
    }
}
