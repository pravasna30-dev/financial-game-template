import { CacheService, CacheDataSource } from './types'
import { SqliteCacheService } from './sqlite-cache'
import { MemoryCacheService } from './memory-cache'

let cacheServiceInstance: CacheService | null = null

/**
 * Get the cache service instance based on configuration
 */
export function getCacheService(): CacheService {
  if (cacheServiceInstance) {
    return cacheServiceInstance
  }

  // Get cache data source from environment variable
  const stockCacheSource = (process.env.STOCK_CACHE_SOURCE || 'sqlite') as CacheDataSource
  const newsCacheSource = (process.env.NEWS_CACHE_SOURCE || 'sqlite') as CacheDataSource

  // For now, use the same source for both (can be extended later)
  const cacheSource = stockCacheSource === newsCacheSource ? stockCacheSource : 'sqlite'

  if (cacheSource === 'sqlite') {
    const dbPath = process.env.CACHE_DB_PATH
    cacheServiceInstance = new SqliteCacheService(dbPath)
    console.log(`[cache] Using SQLite cache at ${dbPath || 'data/cache.db'}`)
  } else {
    cacheServiceInstance = new MemoryCacheService()
    console.log(`[cache] Using in-memory cache`)
  }

  return cacheServiceInstance
}

/**
 * Reset the cache service instance (useful for testing)
 */
export function resetCacheService() {
  if (cacheServiceInstance && 'close' in cacheServiceInstance) {
    (cacheServiceInstance as SqliteCacheService).close()
  }
  cacheServiceInstance = null
}

export type { CacheService, CacheDataSource } from './types'
export { SqliteCacheService } from './sqlite-cache'
export { MemoryCacheService } from './memory-cache'
