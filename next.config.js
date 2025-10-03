/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'loremflickr.com',
                pathname: '/**',
            }, {
                protocol: 'https',
                hostname: 'i.dell.com',
                pathname: '/**',
            }
        ]
    }
}

module.exports = nextConfig
