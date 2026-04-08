const { IOClients } = require('@vtex/api')
const { masterDataFor } = require('@vtex/clients')

class Clients extends IOClients {
  get explorerrecord() {
    return this.getOrSet('explorerrecord', masterDataFor('explorerrecord'))
  }
}

module.exports = { Clients }
