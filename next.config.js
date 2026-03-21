if (!process.env.WORDPRESS_API_URL) {
  throw new Error(`
    Please provide a valid WordPress instance URL.
    Add to your environment variables WORDPRESS_API_URL.
  `)
}

/** @type {import('next').NextConfig} */
module.exports = {
  async redirects() {
    return [
      {
        source: '/posts/cenote-suytun',
        destination: '/cenotes/valladolid/cenote-suytun',
        permanent: true,
      },
      {
        source: '/posts/cenote-choo-ha',
        destination: '/cenotes/merida/cenote-choo-ha',
        permanent: true,
      },
      {
        source: '/posts/cenote-yax-kin',
        destination: '/cenotes/merida/cenote-yax-kin',
        permanent: true,
      },
      {
        source: '/posts/cenote-suytu',
        destination: '/cenotes/yucatan/cenote-suytu',
        permanent: true,
      },
      {
        source: '/posts/cenote-ik-il',
        destination: '/cenotes/yucatan/cenote-ik-kil',
        permanent: true,
      },
      {
        source: '/posts/cenote-cocalitos',
        destination: '/cenotes/yucatan/cenote-cocalitos',
        permanent: true,
      },
      {
        source: '/posts/caverna-maya',
        destination: '/cenotes/yucatan/caverna',
        permanent: true,
      },
      {
        source: '/posts/cenote-sol-y-luna',
        destination: '/cenotes/tulum/cenote-sol-y-luna',
        permanent: true,
      },
      {
        source: '/posts/cenote-calavera-tulum',
        destination: '/cenotes/tulum/cenote-calavera-tulum',
        permanent: true,
      },
      {
        source: '/posts/cenote-dos-ojos',
        destination: '/cenotes/tulum/cenote-dos-ojos',
        permanent: true,
      },
      {
        source: '/posts/centote-xcaret-cancun',
        destination: '/cenotes/tulum/centote-xcaret-cancun',
        permanent: true,
      },
      {
        source: '/posts/cenote-carwash',
        destination: '/cenotes/tulum/cenote-carwash',
        permanent: true,
      },
      {
        source: '/posts/cenote-sac-actun',
        destination: '/cenotes/tulum/cenote-sac-actun',
        permanent: true,
      },
      {
        source: '/posts/cenote-corazon',
        destination: '/cenotes/tulum/cenote-corazon',
        permanent: true,
      },
      {
        source: '/posts/cenote-manati',
        destination: '/cenotes/tulum/cenote-manati',
        permanent: true,
      },
      {
        source: '/posts/cenote-zacil-ha',
        destination: '/cenotes/tulum/cenote-zacil-ha',
        permanent: true,
      },
    
      {
        source: '/cenotes/merida/cenote-yaax-ha',
        destination: '/cenotes/yucatan/cenote-yaax-ha',
        permanent: true,
      }
    ]
  },
  images: {
    unoptimized: true,
    domains: [
      process.env.WORDPRESS_API_URL.match(/(?!(w+)\.)\w*(?:\w+\.)+\w+/)[0], // Valid WP Image domain.
      '0.gravatar.com',
      '1.gravatar.com',
      '2.gravatar.com',
      'secure.gravatar.com',
    ],
  },
}
