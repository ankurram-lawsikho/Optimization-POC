const NodeCache = require('node-cache');

// Create cache instance with TTL of 5 minutes
const cache = new NodeCache({ 
  stdTTL: process.env.CACHE_TTL || 300,
  checkperiod: 120,
  useClones: false
});

// Cache middleware for Express routes
const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    const key = `cache_${req.originalUrl}_${JSON.stringify(req.query)}`;
    
    // Check if data exists in cache
    const cachedData = cache.get(key);
    if (cachedData) {
      console.log(`Cache hit for key: ${key}`);
      return res.json(cachedData);
    }
    
    // Store original res.json method
    const originalJson = res.json;
    
    // Override res.json to cache the response
    res.json = function(data) {
      // Cache the response data
      cache.set(key, data, duration);
      console.log(`Cache set for key: ${key}`);
      
      // Call original json method
      originalJson.call(this, data);
    };
    
    next();
  };
};

// Cache invalidation helper
const invalidateCache = (pattern) => {
  const keys = cache.keys();
  const keysToDelete = keys.filter(key => key.includes(pattern));
  
  if (keysToDelete.length > 0) {
    cache.del(keysToDelete);
    console.log(`Invalidated ${keysToDelete.length} cache entries for pattern: ${pattern}`);
  }
};

// Cache statistics
const getCacheStats = () => {
  return {
    keys: cache.keys().length,
    hits: cache.getStats().hits,
    misses: cache.getStats().misses,
    ksize: cache.getStats().ksize,
    vsize: cache.getStats().vsize
  };
};

module.exports = {
  cache,
  cacheMiddleware,
  invalidateCache,
  getCacheStats
};
