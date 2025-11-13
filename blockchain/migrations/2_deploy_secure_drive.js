const SecureDrive = artifacts.require('SecureDrive');

module.exports = async function (deployer) {
  await deployer.deploy(SecureDrive);
};

