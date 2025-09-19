const autocannon = require('autocannon');
const { performance } = require('perf_hooks');

// Performance test configuration
const testConfig = {
  url: 'http://localhost:3001',
  connections: 10,
  pipelining: 1,
  duration: 30
};

// Test scenarios
const testScenarios = [
  {
    name: 'Get Users (Paginated)',
    path: '/api/users?page=1&limit=10',
    method: 'GET'
  },
  {
    name: 'Get Users with Filter',
    path: '/api/users?city=New York&isActive=true&limit=20',
    method: 'GET'
  },
  {
    name: 'Get Products (Paginated)',
    path: '/api/products?page=1&limit=10',
    method: 'GET'
  },
  {
    name: 'Search Products',
    path: '/api/products/search?q=electronics&limit=20',
    method: 'GET'
  },
  {
    name: 'Get User Stats',
    path: '/api/users/stats',
    method: 'GET'
  },
  {
    name: 'Get Product Stats',
    path: '/api/products/stats',
    method: 'GET'
  }
];

// Run performance test for a specific scenario
const runPerformanceTest = async (scenario) => {
  console.log(`\n🚀 Running performance test: ${scenario.name}`);
  console.log(`📊 Testing: ${scenario.method} ${scenario.path}`);
  
  const startTime = performance.now();
  
  try {
    const result = await autocannon({
      ...testConfig,
      url: `${testConfig.url}${scenario.path}`,
      method: scenario.method
    });
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    return {
      scenario: scenario.name,
      path: scenario.path,
      method: scenario.method,
      duration: duration,
      requests: {
        total: result.requests.total,
        average: result.requests.average,
        min: result.requests.min,
        max: result.requests.max
      },
      latency: {
        average: result.latency.average,
        min: result.latency.min,
        max: result.latency.max,
        p50: result.latency.p50,
        p90: result.latency.p90,
        p99: result.latency.p99
      },
      throughput: {
        average: result.throughput.average,
        min: result.throughput.min,
        max: result.throughput.max
      },
      errors: result.errors,
      timeouts: result.timeouts
    };
  } catch (error) {
    console.error(`❌ Error running test for ${scenario.name}:`, error.message);
    return {
      scenario: scenario.name,
      error: error.message
    };
  }
};

// Run all performance tests
const runAllPerformanceTests = async () => {
  console.log('🎯 Starting comprehensive performance testing...');
  console.log(`🔧 Test Configuration:`);
  console.log(`   - URL: ${testConfig.url}`);
  console.log(`   - Connections: ${testConfig.connections}`);
  console.log(`   - Duration: ${testConfig.duration}s`);
  
  const results = [];
  
  for (const scenario of testScenarios) {
    const result = await runPerformanceTest(scenario);
    results.push(result);
    
    // Wait between tests to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  return results;
};

// Generate performance report
const generatePerformanceReport = (results) => {
  console.log('\n📈 PERFORMANCE TEST RESULTS');
  console.log('='.repeat(80));
  
  const successfulTests = results.filter(r => !r.error);
  const failedTests = results.filter(r => r.error);
  
  if (failedTests.length > 0) {
    console.log('\n❌ FAILED TESTS:');
    failedTests.forEach(test => {
      console.log(`   - ${test.scenario}: ${test.error}`);
    });
  }
  
  if (successfulTests.length > 0) {
    console.log('\n✅ SUCCESSFUL TESTS:');
    console.log('='.repeat(80));
    
    successfulTests.forEach(test => {
      console.log(`\n📊 ${test.scenario}`);
      console.log(`   Path: ${test.method} ${test.path}`);
      console.log(`   Duration: ${test.duration.toFixed(2)}ms`);
      console.log(`   Requests: ${test.requests.total} (avg: ${test.requests.average.toFixed(2)}/s)`);
      console.log(`   Latency: avg=${test.latency.average.toFixed(2)}ms, p90=${test.latency.p90.toFixed(2)}ms, p99=${test.latency.p99.toFixed(2)}ms`);
      console.log(`   Throughput: ${test.throughput.average.toFixed(2)} bytes/s`);
      if (test.errors > 0) console.log(`   ⚠️  Errors: ${test.errors}`);
      if (test.timeouts > 0) console.log(`   ⚠️  Timeouts: ${test.timeouts}`);
    });
    
    // Calculate averages
    const avgLatency = successfulTests.reduce((sum, test) => sum + test.latency.average, 0) / successfulTests.length;
    const avgThroughput = successfulTests.reduce((sum, test) => sum + test.throughput.average, 0) / successfulTests.length;
    const totalRequests = successfulTests.reduce((sum, test) => sum + test.requests.total, 0);
    
    console.log('\n📊 OVERALL STATISTICS:');
    console.log('='.repeat(80));
    console.log(`   Total Requests: ${totalRequests}`);
    console.log(`   Average Latency: ${avgLatency.toFixed(2)}ms`);
    console.log(`   Average Throughput: ${avgThroughput.toFixed(2)} bytes/s`);
    console.log(`   Success Rate: ${((successfulTests.length / results.length) * 100).toFixed(1)}%`);
  }
  
  console.log('\n🎯 PERFORMANCE RECOMMENDATIONS:');
  console.log('='.repeat(80));
  
  // Analyze results and provide recommendations
  const slowTests = successfulTests.filter(test => test.latency.average > 100);
  const highErrorTests = successfulTests.filter(test => test.errors > 0);
  
  if (slowTests.length > 0) {
    console.log('🐌 Slow endpoints detected:');
    slowTests.forEach(test => {
      console.log(`   - ${test.scenario}: ${test.latency.average.toFixed(2)}ms average latency`);
    });
    console.log('   💡 Consider: Database indexing, query optimization, caching');
  }
  
  if (highErrorTests.length > 0) {
    console.log('⚠️  Endpoints with errors:');
    highErrorTests.forEach(test => {
      console.log(`   - ${test.scenario}: ${test.errors} errors`);
    });
    console.log('   💡 Consider: Error handling improvements, input validation');
  }
  
  const fastTests = successfulTests.filter(test => test.latency.average < 50);
  if (fastTests.length > 0) {
    console.log('⚡ Well-performing endpoints:');
    fastTests.forEach(test => {
      console.log(`   - ${test.scenario}: ${test.latency.average.toFixed(2)}ms average latency`);
    });
  }
};

// Main execution
const main = async () => {
  try {
    console.log('🎯 Optimization POC - Performance Testing Suite');
    console.log('='.repeat(60));
    
    const results = await runAllPerformanceTests();
    generatePerformanceReport(results);
    
    console.log('\n✅ Performance testing completed!');
  } catch (error) {
    console.error('❌ Performance testing failed:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runPerformanceTest,
  runAllPerformanceTests,
  generatePerformanceReport
};