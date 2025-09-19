const cluster = require('cluster');
const os = require('os');

// Cluster configuration
const setupCluster = () => {
  const numCPUs = os.cpus().length;
  const maxWorkers = process.env.MAX_WORKERS || Math.min(numCPUs, 4);
  
  if (cluster.isMaster && process.env.CLUSTER_MODE !== 'false') {
    console.log(`Master process ${process.pid} is running`);
    console.log(`Starting ${maxWorkers} worker processes...`);
    
    // Fork workers
    for (let i = 0; i < maxWorkers; i++) {
      cluster.fork();
    }
    
    // Handle worker exit
    cluster.on('exit', (worker, code, signal) => {
      console.log(`Worker ${worker.process.pid} died with code ${code} and signal ${signal}`);
      console.log('Starting a new worker...');
      cluster.fork();
    });
    
    // Handle worker online
    cluster.on('online', (worker) => {
      console.log(`Worker ${worker.process.pid} is online`);
    });
    
    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('Master received SIGTERM, shutting down gracefully...');
      for (const id in cluster.workers) {
        cluster.workers[id].kill();
      }
    });
    
    return false; // Return false to indicate this is the master process
  } else {
    console.log(`Worker process ${process.pid} started`);
    return true; // Return true to indicate this is a worker process
  }
};

// Get cluster information
const getClusterInfo = () => {
  if (cluster.isMaster) {
    return {
      isMaster: true,
      workers: Object.keys(cluster.workers).length,
      totalCPUs: os.cpus().length,
      platform: os.platform(),
      arch: os.arch()
    };
  } else {
    return {
      isMaster: false,
      workerId: cluster.worker.id,
      processId: process.pid
    };
  }
};

module.exports = {
  setupCluster,
  getClusterInfo
};
