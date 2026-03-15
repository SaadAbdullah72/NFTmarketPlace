import { createPublicClient, http, parseAbiItem } from 'viem'
import { sepolia } from 'viem/chains'
import CollectionFactoryABI from '../contracts/CollectionFactory.json'
import MarketplaceABI from '../contracts/Marketplace.json'
import NFTCollectionABI from '../contracts/NFTCollection.json'

export const FACTORY_ADDRESS = "0x5774c16117e47beccE1582Be4e06eE77dfc911c8"
export const MARKETPLACE_ADDRESS = "0xab1436B8A5c777D6FFCACf5db8EBA1A1d088c819"
export const AUCTION_ADDRESS = "0xEC2918A0FDdae2918681aEcDA65B30AFcbAad7B2"

// Factory was deployed at 10446509. We index from just before that to find ALL data.
export const START_BLOCK = 10446500n 

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http('https://ethereum-sepolia-rpc.publicnode.com')
})

const IPFS_GATEWAY = 'https://gateway.pinata.cloud/ipfs/'

/**
 * Fetches logs in chunks to stay within RPC limits (e.g., 10k-100k blocks)
 */
async function getLogsInChunks(params, chunkSize = 100000n) {
  try {
    const currentBlock = await publicClient.getBlockNumber();
    const fromBlock = params.fromBlock || START_BLOCK;
    const toBlock = (params.toBlock === 'latest' || params.toBlock === undefined) ? currentBlock : params.toBlock;
    
    if (fromBlock > toBlock) {
      console.log(`[Indexer] Range invalid: from ${fromBlock} to ${toBlock}`);
      return [];
    }

    let allLogs = [];
    for (let start = fromBlock; start <= toBlock; start += chunkSize + 1n) {
      const end = start + chunkSize > toBlock ? toBlock : start + chunkSize;
      console.log(`[Indexer] Fetching ${params.event?.name || 'logs'} from ${start} to ${end}...`);
      
      const logs = await publicClient.getLogs({
        ...params,
        fromBlock: start,
        toBlock: end
      });
      allLogs = [...allLogs, ...logs];
    }
    return allLogs;
  } catch (e) {
    console.error("Chunk Fetch Error:", e.message);
    return [];
  }
}

export async function fetchMarketplaceData() {
  console.log("--- FETCHING MARKETPLACE DATA (v2.2-RESOLVE) ---")
  try {
    // 1. Fetch all collections created
    const collectionLogs = await getLogsInChunks({
      address: FACTORY_ADDRESS,
      event: parseAbiItem('event CollectionCreated(address indexed owner, address indexed collectionAddress, string name, string symbol)'),
    });

    console.log(`Found ${collectionLogs.length} collections.`);

    const allCollections = collectionLogs.map(log => ({
      owner: log.args.owner,
      address: log.args.collectionAddress,
      name: log.args.name,
      symbol: log.args.symbol
    }))

    const collections = allCollections

    // 2. Fetch all minted NFTs across all collections
    let allNFTs = []
    
    const GATEWAYS = [
      'https://ipfs.io/ipfs/',
      'https://gateway.pinata.cloud/ipfs/',
      'https://cloudflare-ipfs.com/ipfs/'
    ]

    async function tryGateways(ipfsPath) {
      const cid = ipfsPath.replace('ipfs://', '')
      for (const gw of GATEWAYS) {
        try {
          const res = await fetch(`${gw}${cid}`, { signal: AbortSignal.timeout(5000) })
          if (res.ok) return await res.json()
        } catch (e) {
          console.warn(`Gateway ${gw} failed:`, e.message)
        }
      }
      return null
    }

    for (const coll of collections) {
      try {
        const mintLogs = await getLogsInChunks({
          address: coll.address,
          event: parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'),
          args: { from: '0x0000000000000000000000000000000000000000' }
        })

        console.log(`[Indexer] Collection ${coll.name}: Found ${mintLogs.length} NFTs. Resolving metadata...`)

        const resolvedBatch = await Promise.all(mintLogs.map(async (log) => {
          const tokenId = log.args.tokenId
          const creator = log.args.to
          
          let nftData = {
            id: `${coll.address}-${tokenId}`,
            collectionAddress: coll.address,
            tokenId: tokenId.toString(),
            name: `${coll.name} #${tokenId}`,
            description: "Authentic NFT",
            creator: creator.toLowerCase(),
            owner: creator.toLowerCase(),
            image: `https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500&q=80`,
            price: null,
            listed: false
          }
          
          try {
            const tUri = await publicClient.readContract({
              address: coll.address,
              abi: NFTCollectionABI.abi,
              functionName: 'tokenURI',
              args: [tokenId]
            })

            if (tUri) {
              let meta = null
              if (tUri.startsWith('data:application/json;base64,')) {
                try {
                  meta = JSON.parse(atob(tUri.split(',')[1]))
                } catch (e) { console.error("Base64 error", e) }
              } else {
                meta = await tryGateways(tUri)
              }

              if (meta) {
                nftData.name = meta.name || nftData.name
                nftData.description = meta.description || nftData.description
                if (meta.image) {
                  const imageCid = meta.image.replace('ipfs://', '')
                  nftData.image = `${GATEWAYS[0]}${imageCid}` // Use primary gateway for display
                }
              }
            }
          } catch (err) {
            console.warn(`[Indexer] Resolve error for ${tokenId}:`, err.message)
          }
          return nftData
        }))

        allNFTs = [...allNFTs, ...resolvedBatch]
      } catch (err) {
        console.error(`[Indexer] Error indexing collection ${coll.address}:`, err.message)
      }
    }

    console.log(`Total NFTs found: ${allNFTs.length}`)

    // 3. Fetch Marketplace events
    const [listedLogs, soldLogs, canceledLogs] = await Promise.all([
      getLogsInChunks({
        address: MARKETPLACE_ADDRESS,
        event: parseAbiItem('event ItemListed(address indexed seller, address indexed nftAddress, uint256 indexed tokenId, uint256 price)'),
      }),
      getLogsInChunks({
        address: MARKETPLACE_ADDRESS,
        event: parseAbiItem('event ItemSold(address indexed buyer, address indexed nftAddress, uint256 indexed tokenId, uint256 price)'),
      }),
      getLogsInChunks({
        address: MARKETPLACE_ADDRESS,
        event: parseAbiItem('event ItemCanceled(address indexed seller, address indexed nftAddress, uint256 indexed tokenId)'),
      })
    ])

    for (const nft of allNFTs) {
      const nftAddr = nft.collectionAddress.toLowerCase()
      const nftId = nft.tokenId.toString()

      const listedEventsForNft = listedLogs.filter(l => l.args.nftAddress.toLowerCase() === nftAddr && l.args.tokenId.toString() === nftId)
      const latestListing = listedEventsForNft.length > 0 ? listedEventsForNft[listedEventsForNft.length - 1] : null

      const soldEventsForNft = soldLogs.filter(l => l.args.nftAddress.toLowerCase() === nftAddr && l.args.tokenId.toString() === nftId)
      const latestSale = soldEventsForNft.length > 0 ? soldEventsForNft[soldEventsForNft.length - 1] : null

      const cancelEventsForNft = canceledLogs.filter(l => l.args.nftAddress.toLowerCase() === nftAddr && l.args.tokenId.toString() === nftId)
      const latestCancel = cancelEventsForNft.length > 0 ? cancelEventsForNft[cancelEventsForNft.length - 1] : null

      if (latestListing) {
        const listingBlock = latestListing.blockNumber
        const saleBlock = latestSale ? latestSale.blockNumber : 0n
        const cancelBlock = latestCancel ? latestCancel.blockNumber : 0n

        if (saleBlock > listingBlock) {
          nft.owner = latestSale.args.buyer.toLowerCase()
          nft.listed = false
        } else if (cancelBlock > listingBlock) {
          nft.listed = false
        } else {
          nft.listed = true
          nft.price = latestListing.args.price
          nft.seller = latestListing.args.seller.toLowerCase()
        }
      } else if (latestSale) {
        nft.owner = latestSale.args.buyer.toLowerCase()
      }
    }

    return { collections, nfts: allNFTs }
  } catch (error) {
    console.error("Error fetching marketplace data:", error)
    return { collections: [], nfts: [] }
  }
}
