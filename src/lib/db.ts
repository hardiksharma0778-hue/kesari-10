// @ts-nocheck
/**
 * Null-safe Prisma client singleton.
 * Returns a Proxy during build time if Prisma is not available,
 * so pages that call db.xyz.findMany() get [] instead of crashing.
 */

declare global { var __prisma: any }

function createNullSafeProxy(): any {
  const handler: ProxyHandler<any> = {
    get(_target, prop) {
      // Return a model proxy for any property access
      return new Proxy({}, {
        get(_t, method) {
          // Any model method returns a safe default
          return async (..._args: any[]) => {
            if (method === 'findMany') return []
            if (method === 'findFirst') return null
            if (method === 'findUnique') return null
            if (method === 'count') return 0
            if (method === 'create') return null
            if (method === 'update') return null
            if (method === 'delete') return null
            if (method === 'upsert') return null
            if (method === 'deleteMany') return { count: 0 }
            if (method === 'updateMany') return { count: 0 }
            if (method === 'createMany') return { count: 0 }
            if (method === 'aggregate') return {}
            if (method === 'groupBy') return []
            return null
          }
        }
      })
    }
  }
  return new Proxy({}, handler)
}

function createPrismaClient() {
  try {
    const { PrismaClient } = require('@prisma/client')
    const client = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    })
    return client
  } catch {
    console.warn('[Kesari] Prisma client not available — using null-safe proxy. Run: npx prisma generate && npx prisma db push')
    return createNullSafeProxy()
  }
}

if (!globalThis.__prisma) {
  globalThis.__prisma = createPrismaClient()
}

export const db = globalThis.__prisma
export default db
