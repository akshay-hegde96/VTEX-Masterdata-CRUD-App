const { Service } = require('@vtex/api')
const { Clients } = require('./clients')

const ENTITY = 'aviationtrainserviceqa_runnerapp_explorerrecord'
const DEFAULT_FIELDS = ['id', 'name', 'email', 'status']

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

async function getParsedBody(ctx) {
  let body = ctx.request.body || {}

  if (!body || Object.keys(body).length === 0) {
    const raw = await readRawBody(ctx.req)
    body = raw ? JSON.parse(raw) : {}
  }

  if (typeof body === 'string') {
    body = JSON.parse(body)
  }

  return body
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
            : DEFAULT_FIELDS

        const where =
          typeof rawWhere === 'string' && rawWhere.trim()
            ? rawWhere.trim()
            : ''

        const data = await ctx.clients.masterdata.searchDocuments({
          dataEntity: ENTITY,
          fields: fieldList,
          pagination: {
            page: 1,
            pageSize: 50,
          },
          schema: '0.0.12-runnerappadi',
          where,
        })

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

    mdGetDocument: async (ctx) => {
      try {
        const { id } = ctx.vtex.route.params

        if (!id) {
          ctx.status = 400
          ctx.body = { error: 'Missing document id' }
          return
        }

        const data = await ctx.clients.masterdata.getDocument({
          dataEntity: ENTITY,
          id,
          fields: DEFAULT_FIELDS,
        })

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
        const body = await getParsedBody(ctx)
        const data = await ctx.clients.explorerrecord.save(body)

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

    mdUpdateDocument: async (ctx) => {
      try {
        const { id } = ctx.vtex.route.params

        if (!id) {
          ctx.status = 400
          ctx.body = { error: 'Missing document id' }
          return
        }

        const body = await getParsedBody(ctx)
        const data = await ctx.clients.explorerrecord.update(id, body)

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

    mdBulkCreate: async (ctx) => {
      try {
        const body = await getParsedBody(ctx)
        const rows = Array.isArray(body.rows) ? body.rows : []

        const results = []

        for (const row of rows) {
          try {
            const created = await ctx.clients.explorerrecord.save(row)
            results.push({
              success: true,
              input: row,
              result: toPlainBody(created),
            })
          } catch (err) {
            results.push({
              success: false,
              input: row,
              error: err.message,
              details: err.response && err.response.data,
            })
          }
        }

        ctx.status = 200
        ctx.body = { total: rows.length, results }
      } catch (err) {
        ctx.status = 500
        ctx.body = {
          error: err.message,
        }
      }
    },

    mdBulkUpdate: async (ctx) => {
      try {
        const body = await getParsedBody(ctx)
        const rows = Array.isArray(body.rows) ? body.rows : []

        const results = []

        for (const row of rows) {
          try {
            const { id, ...payload } = row

            if (!id) {
              results.push({
                success: false,
                input: row,
                error: 'Missing id',
              })
              continue
            }

            const updated = await ctx.clients.explorerrecord.update(id, payload)
            results.push({
              success: true,
              input: row,
              result: toPlainBody(updated),
            })
          } catch (err) {
            results.push({
              success: false,
              input: row,
              error: err.message,
              details: err.response && err.response.data,
            })
          }
        }

        ctx.status = 200
        ctx.body = { total: rows.length, results }
      } catch (err) {
        ctx.status = 500
        ctx.body = {
          error: err.message,
        }
      }
    },

    mdBulkDelete: async (ctx) => {
      try {
        const body = await getParsedBody(ctx)
        const rows = Array.isArray(body.rows) ? body.rows : []

        const results = []

        for (const row of rows) {
          try {
            const { id } = row

            if (!id) {
              results.push({
                success: false,
                input: row,
                error: 'Missing id',
              })
              continue
            }

            const deleted = await ctx.clients.explorerrecord.delete(id)
            results.push({
              success: true,
              input: row,
              result: toPlainBody(deleted),
            })
          } catch (err) {
            results.push({
              success: false,
              input: row,
              error: err.message,
              details: err.response && err.response.data,
            })
          }
        }

        ctx.status = 200
        ctx.body = { total: rows.length, results }
      } catch (err) {
        ctx.status = 500
        ctx.body = {
          error: err.message,
        }
      }
    },
  },
})

exports.default = service
