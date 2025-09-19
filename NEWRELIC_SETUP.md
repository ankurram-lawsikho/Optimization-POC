# New Relic APM Integration Setup

This document explains how to set up and use New Relic Application Performance Monitoring (APM) with the Optimization POC project.

## 🚀 **What's Implemented**

### **1. New Relic Agent Integration**
- **Automatic Instrumentation**: Express.js, PostgreSQL, and Node.js core modules
- **Custom Instrumentation**: Database queries, cache operations, and clustering
- **Performance Monitoring**: Response times, throughput, and error rates
- **Error Tracking**: Automatic error collection and analysis
- **Custom Metrics**: Application-specific performance metrics
- **Custom Events**: Business logic and optimization events

### **2. Monitoring Features**
- **Database Performance**: Query times, connection pool usage, slow queries
- **Cache Performance**: Hit/miss ratios, cache operations, memory usage
- **System Metrics**: Memory usage, CPU utilization, process monitoring
- **API Performance**: Request/response times, error rates, throughput
- **Clustering Monitoring**: Worker process management and load distribution

### **3. Custom Instrumentation**
- **Database Queries**: Automatic timing and error tracking
- **Cache Operations**: Hit/miss tracking and performance metrics
- **Custom Events**: Optimization events, performance tests, errors
- **Custom Metrics**: Application-specific KPIs and performance indicators

## 📋 **Setup Instructions**

### **Step 1: Get New Relic License Key**
1. Sign up for a New Relic account at [newrelic.com](https://newrelic.com)
2. Create a new application in your New Relic dashboard
3. Copy your license key from the application settings

### **Step 2: Configure Environment Variables**
```bash
# Copy the example environment file
cp server/env.example server/.env

# Edit the .env file and add your New Relic configuration
NEW_RELIC_APP_NAME=Optimization POC
NEW_RELIC_LICENSE_KEY=your-actual-license-key-here
NEW_RELIC_LOG_LEVEL=info
NEW_RELIC_PROCESS_HOST_DISPLAY_NAME=Optimization POC Server
```

### **Step 3: Install Dependencies**
```bash
cd server
npm install
```

### **Step 4: Start the Application**
```bash
npm run dev
```

## 🔍 **New Relic Dashboard Features**

### **1. Application Performance**
- **Response Time**: Average response times for all endpoints
- **Throughput**: Requests per minute
- **Error Rate**: Percentage of failed requests
- **Apdex Score**: User satisfaction score

### **2. Database Monitoring**
- **Query Performance**: Slowest database queries
- **Connection Pool**: Active and idle connections
- **Query Count**: Number of database operations
- **Error Tracking**: Database connection and query errors

### **3. Custom Metrics**
- **Cache Performance**: Hit/miss ratios and cache operations
- **System Resources**: Memory usage and CPU utilization
- **Optimization Events**: Custom business logic events
- **Performance Tests**: Load testing results

### **4. Error Analysis**
- **Error Trends**: Error rates over time
- **Error Details**: Stack traces and error context
- **Error Grouping**: Similar errors grouped together
- **Custom Error Events**: Application-specific error tracking

## 🛠️ **New Relic API Endpoints**

### **Dashboard Information**
```bash
GET /newrelic/dashboard
```
Returns New Relic monitoring status and configuration.

### **Custom Metrics**
```bash
POST /newrelic/metrics
Content-Type: application/json

{
  "metricName": "CustomMetric",
  "value": 123.45,
  "attributes": {
    "category": "performance",
    "type": "response_time"
  }
}
```

### **Custom Events**
```bash
POST /newrelic/events
Content-Type: application/json

{
  "eventType": "UserAction",
  "data": {
    "action": "login",
    "userId": 123,
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

### **Performance Testing**
```bash
POST /newrelic/performance-test
```
Simulates a performance test and records metrics.

### **Error Simulation**
```bash
POST /newrelic/simulate-error
Content-Type: application/json

{
  "errorType": "database"
}
```

### **Configuration Info**
```bash
GET /newrelic/config
```
Returns New Relic configuration and status.

## 📊 **Monitoring Capabilities**

### **1. Automatic Monitoring**
- **HTTP Requests**: All API endpoints automatically monitored
- **Database Queries**: Sequelize queries tracked with timing
- **Error Tracking**: Unhandled errors automatically captured
- **Performance Metrics**: Response times and throughput

### **2. Custom Monitoring**
- **Cache Operations**: Hit/miss ratios and performance
- **System Resources**: Memory and CPU usage
- **Optimization Events**: Custom business logic tracking
- **Performance Tests**: Load testing and benchmarking

### **3. Real-time Alerts**
- **Error Rate Thresholds**: Alert when error rate exceeds limits
- **Response Time Alerts**: Notify when response times are slow
- **Resource Usage**: Alert on high memory or CPU usage
- **Custom Metrics**: Alert on application-specific KPIs

## 🎯 **Key Metrics Tracked**

### **Performance Metrics**
- `Custom/ResponseTime`: API response times
- `Custom/RequestCount`: Number of requests
- `Custom/Database/QueryTime`: Database query duration
- `Custom/Cache/HitRate`: Cache hit percentage
- `Custom/Memory/HeapUsed`: Memory usage

### **Business Metrics**
- `OptimizationEvent`: Custom optimization events
- `UsersQuery`: User query performance
- `ProductsQuery`: Product query performance
- `ServerStartup`: Server initialization events
- `PerformanceTest`: Load testing results

### **Error Metrics**
- `ApplicationError`: Application-specific errors
- `DatabaseError`: Database-related errors
- `SlowQuery`: Slow database queries
- `SlowRequest`: Slow API requests
- `MemoryPressure`: High memory usage events

## 🔧 **Configuration Options**

### **New Relic Configuration File**
The `server/newrelic.js` file contains comprehensive configuration:

```javascript
exports.config = {
  app_name: ['Optimization POC'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  distributed_tracing: { enabled: true },
  logging: { level: 'info' },
  performance: { enabled: true, sample_rate: 1.0 },
  error_collector: { enabled: true },
  transaction_tracer: { enabled: true },
  browser_monitoring: { enabled: true },
  custom_events: { enabled: true },
  custom_metrics: { enabled: true },
  application_logging: { enabled: true }
};
```

### **Environment Variables**
- `NEW_RELIC_APP_NAME`: Application name in New Relic
- `NEW_RELIC_LICENSE_KEY`: Your New Relic license key
- `NEW_RELIC_LOG_LEVEL`: Logging level (trace, debug, info, warn, error)
- `NEW_RELIC_PROCESS_HOST_DISPLAY_NAME`: Display name for the process

## 📈 **Performance Insights**

### **1. Application Performance**
- **Response Time Trends**: Track performance over time
- **Throughput Analysis**: Monitor request volume
- **Error Rate Monitoring**: Track application health
- **Apdex Scoring**: User satisfaction metrics

### **2. Database Performance**
- **Query Analysis**: Identify slow queries
- **Connection Pool Monitoring**: Track database connections
- **Index Usage**: Monitor database optimization
- **Error Tracking**: Database-related issues

### **3. System Performance**
- **Memory Usage**: Track memory consumption
- **CPU Utilization**: Monitor system resources
- **Process Monitoring**: Track worker processes
- **Cache Performance**: Monitor caching effectiveness

## 🚨 **Alerting and Notifications**

### **Default Alerts**
- **Error Rate**: Alert when error rate > 5%
- **Response Time**: Alert when response time > 2 seconds
- **Memory Usage**: Alert when memory usage > 90%
- **Database Errors**: Alert on database connection issues

### **Custom Alerts**
- **Cache Hit Rate**: Alert when cache hit rate < 60%
- **Slow Queries**: Alert on queries > 1 second
- **High Memory Usage**: Alert when heap usage > 500MB
- **Performance Degradation**: Alert on response time increases

## 📚 **Best Practices**

### **1. Monitoring Strategy**
- **Set Appropriate Thresholds**: Configure alerts based on your SLA
- **Monitor Key Metrics**: Focus on business-critical performance indicators
- **Regular Review**: Review metrics and adjust thresholds regularly
- **Documentation**: Document custom metrics and their business value

### **2. Performance Optimization**
- **Identify Bottlenecks**: Use New Relic to find performance issues
- **Track Improvements**: Monitor the impact of optimization changes
- **Load Testing**: Use performance tests to validate improvements
- **Continuous Monitoring**: Monitor performance in production

### **3. Error Management**
- **Error Classification**: Categorize errors by type and severity
- **Root Cause Analysis**: Use New Relic to investigate error causes
- **Error Prevention**: Implement proactive error handling
- **Incident Response**: Use alerts for rapid incident response

## 🔗 **Useful Links**

- [New Relic Documentation](https://docs.newrelic.com/docs/agents/nodejs-agent)
- [New Relic Dashboard](https://one.newrelic.com)
- [Node.js Agent Configuration](https://docs.newrelic.com/docs/agents/nodejs-agent/configuration/nodejs-agent-configuration)
- [Custom Metrics Guide](https://docs.newrelic.com/docs/agents/nodejs-agent/api-guides/nodejs-agent-api)
- [Error Tracking](https://docs.newrelic.com/docs/agents/nodejs-agent/features/error-tracking-nodejs-agent)

## 🎯 **Next Steps**

1. **Configure License Key**: Add your New Relic license key to the environment
2. **Start Monitoring**: Run the application and check the New Relic dashboard
3. **Set Up Alerts**: Configure alerts for critical metrics
4. **Customize Metrics**: Add application-specific custom metrics
5. **Performance Testing**: Run load tests and monitor the results
6. **Optimization**: Use insights to optimize application performance

The New Relic integration provides comprehensive monitoring and performance insights for your optimization POC, helping you understand and improve application performance in real-time.
