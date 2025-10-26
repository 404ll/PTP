import { createConfig, http } from 'wagmi'
import { localhost, hardhat } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'

export const config = createConfig({
  chains: [localhost, hardhat],
  connectors: [injected()],
  transports: {
    [localhost.id]: http('http://localhost:8545'),
    [hardhat.id]: http('http://localhost:8545'),
  },
})
