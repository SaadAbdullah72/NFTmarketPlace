const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY
const PINATA_API_SECRET = import.meta.env.VITE_PINATA_API_SECRET
const PINATA_JWT = import.meta.env.VITE_PINATA_JWT

/**
 * Uploads a file to IPFS via Pinata
 * @param {File} file - The file object to upload
 * @returns {Promise<string>} - The IPFS CID
 */
export async function uploadFileToIPFS(file) {
  if (!PINATA_JWT && (!PINATA_API_KEY || !PINATA_API_SECRET)) {
    throw new Error("Pinata API credentials missing. Please check your .env file.")
  }

  const formData = new FormData()
  formData.append('file', file)

  const metadata = JSON.stringify({
    name: file.name,
  })
  formData.append('pinataMetadata', metadata)

  const options = JSON.stringify({
    cidVersion: 0,
  })
  formData.append('pinataOptions', options)

  const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`
    },
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`IPFS Upload Error: ${error.error.details || error.error}`)
  }

  const data = await response.json()
  return data.IpfsHash
}

/**
 * Uploads JSON metadata to IPFS via Pinata
 * @param {Object} metadata - The JSON metadata object
 * @returns {Promise<string>} - The IPFS CID
 */
export async function uploadMetadataToIPFS(metadata) {
  if (!PINATA_JWT) {
    throw new Error("Pinata JWT missing. Please check your .env file.")
  }

  const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${PINATA_JWT}`
    },
    body: JSON.stringify({
      pinataContent: metadata,
      pinataMetadata: {
        name: `${metadata.name}-metadata.json`
      }
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`IPFS Metadata Error: ${error.error.details || error.error}`)
  }

  const data = await response.json()
  return data.IpfsHash
}

export function getGatewayUrl(ipfsUrl) {
  if (!ipfsUrl) return ''
  if (ipfsUrl.startsWith('ipfs://')) {
    return ipfsUrl.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/')
  }
  return ipfsUrl
}
