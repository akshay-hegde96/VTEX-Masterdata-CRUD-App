const { Service } = require('@vtex/api')
const { Clients } = require('./clients')

async function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''

    req.on('data', (chunk) => {
      data += chunk
    })

    req.on('end', () => resolve(data))
    req.on('error', (err) => reject(err))
  })
}

function toPlainBody(data) {
  if (data == null) return {}
  if (typeof data === 'string') return { message: data }

  try {
    return JSON.parse(JSON.stringify(data))
  } catch (err) {
    return {
      id: data.id,
      documentId: data.documentId,
      href: data.href,
      status: data.status,
      message: 'Response received but contained non-serializable fields',
    }
  }
}

const service = new Service({
  clients: {
    implementation: Clients,
  },
  routes: {
    mdSearch: async (ctx) => {
      try {
        const rawFields = ctx.query.fields
        const rawWhere = ctx.query.where

        const fieldList =
          typeof rawFields === 'string' && rawFields.trim()
            ? rawFields.split(',').map((x) => x.trim()).filter(Boolean)
            : ['name', 'email', 'status']

        const where =
          typeof rawWhere === 'string' && rawWhere.trim()
            ? rawWhere.trim()
            : ''

        const data = await ctx.clients.masterdata.searchDocuments({
          dataEntity: 'aviationtrainserviceqa_runnerapp_explorerrecord',
          fields: fieldList,
          pagination: {
            page: 1,
            pageSize: 20,
          },
          schema: '0.0.12-runnerappadi',
          where,
        })

        ctx.status = 200
        ctx.body = toPlainBody(data)
      } catch (err) {
        console.error('mdSearch error:', err)
        ctx.status = (err.response && err.response.status) || 500
        ctx.body = {
          error: err.message,
          details: err.response && err.response.data,
        }
      }
    },

    mdGetDocument: async (ctx) => {
      try {
        const { id } = ctx.vtex.route.params

        if (!id) {
          ctx.status = 400
          ctx.body = { error: 'Missing document id' }
          return
        }

        const data = await ctx.clients.explorerrecord.get(id)

        ctx.status = 200
        ctx.body = toPlainBody(data)
      } catch (err) {
        ctx.status = (err.response && err.response.status) || 500
        ctx.body = {
          error: err.message,
          details: err.response && err.response.data,
        }
      }
    },

    mdCreateDocument: async (ctx) => {
      try {
        let body = ctx.request.body || {}

        if (!body || Object.keys(body).length === 0) {
          const raw = await new Promise((resolve, reject) => {
            let data = ''

            ctx.req.on('data', (chunk) => {
              data += chunk
            })

            ctx.req.on('end', () => resolve(data))
            ctx.req.on('error', (err) => reject(err))
          })

          body = raw ? JSON.parse(raw) : {}
        }

        console.log('mdCreateDocument final body:', body)

        const data = await ctx.clients.explorerrecord.save(body)

        ctx.status = 200
        ctx.body = data
      } catch (err) {
        console.error('mdCreateDocument error:', err)

        ctx.status = (err.response && err.response.status) || 500
        ctx.body = {
          error: err.message,
          details: err.response && err.response.data,
        }
      }
    },

    mdUpdateDocument: async (ctx) => {
      try {
        const { id } = ctx.vtex.route.params

        if (!id) {
          ctx.status = 400
          ctx.body = { error: 'Missing document id' }
          return
        }

        let body = ctx.request.body || {}

        if (!body || Object.keys(body).length === 0) {
          const raw = await readRawBody(ctx.req)
          body = raw ? JSON.parse(raw) : {}
        }

        console.log('mdUpdateDocument final body:', body)

        const data = await ctx.clients.explorerrecord.update(id, body)

        ctx.status = 200
        ctx.body = toPlainBody(data)
      } catch (err) {
        console.error('mdUpdateDocument error:', err)
        ctx.status = (err.response && err.response.status) || 500
        ctx.body = {
          error: err.message,
          details: err.response && err.response.data,
        }
      }
    },

    mdDeleteDocument: async (ctx) => {
      try {
        const { id } = ctx.vtex.route.params

        if (!id) {
          ctx.status = 400
          ctx.body = { error: 'Missing document id' }
          return
        }

        const data = await ctx.clients.explorerrecord.delete(id)

        ctx.status = 200
        ctx.body = toPlainBody(data)
      } catch (err) {
        ctx.status = (err.response && err.response.status) || 500
        ctx.body = {
          error: err.message,
          details: err.response && err.response.data,
        }
      }
    },
  },
})

exports.default = service
