import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';

// Let the dev client hydrate over Wi-Fi. Only include private IPv4 addresses
// bound to this machine, never a wildcard for other hosts on the network.
const localAddresses = Object.values(networkInterfaces())
  .flatMap((entries) => entries ?? [])
  .filter(({ family, address }) =>
    family === 'IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)
  )
  .map(({ address }) => address);

const nextConfig: NextConfig = {
  // The floating dev badge covers the first contact on narrow phones.
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1', ...localAddresses],
};

export default nextConfig;
