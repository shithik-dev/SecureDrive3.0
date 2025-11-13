require('dotenv').config();

const { GANACHE_HOST, GANACHE_PORT, GANACHE_NETWORK_ID } = process.env;

module.exports = {
  networks: {
    development: {
      host: GANACHE_HOST || '127.0.0.1',
      port: Number(GANACHE_PORT || 7545),
      network_id: GANACHE_NETWORK_ID || '1337',
    },
  },
  compilers: {
    solc: {
      version: '0.8.0',
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
  },
  db: {
    enabled: false,
  },
};

