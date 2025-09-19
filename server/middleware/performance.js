const performance = require('perf_hooks');

// Performance monitoring middleware
const performanceMiddleware = (req, res, next) => {
  const startTime = performance.performance.now();
  
  // Store start time in request object
  req.startTime = startTime;
  
  // Override res.end to measure response time
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const endTime = performance.performance.now();
    const duration = endTime - startTime;
    
    // Add performance headers
    res.setHeader('X-Response-Time', `${duration.toFixed(2)}ms`);
    res.setHeader('X-Process-Time', `${process.hrtime.bigint()}`);
    
    // Log slow requests
    if (duration > 1000) {
      console.warn(`Slow request detected: ${req.method} ${req.originalUrl} - ${duration.toFixed(2)}ms`);
    }
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Memory usage monitoring
const getMemoryUsage = () => {
  const usage = process.memoryUsage();
  return {
    rss: Math.round(usage.rss / 1024 / 1024 * 100) / 100,
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024 * 100) / 100,
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024 * 100) / 100,
    external: Math.round(usage.external / 1024 / 1024 * 100) / 100,
    arrayBuffers: Math.round(usage.arrayBuffers / 1024 / 1024 * 100) / 100
  };
};

// CPU usage monitoring
const getCPUUsage = () => {
  const cpus = require('os').cpus();
  return {
    cores: cpus.length,
    model: cpus[0].model,
    speed: cpus[0].speed
  };
};

// System metrics
const getSystemMetrics = () => {
  return {
    uptime: process.uptime(),
    memory: getMemoryUsage(),
    cpu: getCPUUsage(),
    platform: process.platform,
    nodeVersion: process.version,
    pid: process.pid
  };
};

module.exports = {
  performanceMiddleware,
  getMemoryUsage,
  getCPUUsage,
  getSystemMetrics
};
