# Meta API Module

This module provides comprehensive metadata about your entire API system with optimized performance and minimal response times.

## 🚀 Performance Optimizations

- **Caching**: System stats are cached for 30 seconds to avoid repeated database queries
- **Parallel Queries**: All database operations run in parallel using `Promise.all()`
- **Minimal Data**: Only essential information is fetched and returned
- **Response Time Tracking**: Built-in performance monitoring

## 📊 Available Endpoints

### Main Meta Endpoint

```
GET /api/v1/meta
```

**Description**: Complete API metadata including all modules, endpoints, system stats, and performance metrics.

**Response Time**: ~50-100ms (cached stats)

### System Statistics

```
GET /api/v1/meta/stats
```

**Description**: Real-time system statistics (cached for 30 seconds).

**Response Time**: ~20-50ms (cached)

### API Modules

```
GET /api/v1/meta/modules
```

**Description**: Complete list of all API modules and their endpoints.

**Response Time**: ~5-10ms (no database queries)

## 📋 Response Structure

### Main Meta Response

```json
{
  "success": true,
  "message": "API metadata retrieved successfully",
  "data": {
    "api": {
      "version": "1.0.0",
      "baseUrl": "/api/v1",
      "totalModules": 8,
      "totalEndpoints": 41,
      "modules": [...]
    },
    "system": {
      "name": "Fish Site Backend API",
      "version": "1.0.0",
      "description": "Comprehensive fish marketplace backend...",
      "environment": "development",
      "uptime": 3600,
      "timestamp": "2024-01-01T00:00:00.000Z"
    },
    "stats": {
      "totalProducts": 150,
      "totalCategories": 25,
      "totalOrders": 500,
      "totalUsers": 50,
      "totalBlogs": 30,
      "totalCoupons": 10,
      "activeCoupons": 8
    },
    "performance": {
      "responseTime": 45.67,
      "memoryUsage": {
        "rss": 45678912,
        "heapTotal": 20971520,
        "heapUsed": 15728640,
        "external": 1234567
      }
    }
  }
}
```

## 🔧 Features

### Comprehensive API Documentation

- **All Endpoints**: Complete list of every API endpoint
- **Method Information**: HTTP methods for each endpoint
- **Authentication**: Which endpoints require authentication
- **Role Requirements**: Required user roles for protected endpoints
- **File Upload**: Endpoints that support file uploads

### Real-time System Statistics

- **Database Counts**: Live counts from all collections
- **Performance Metrics**: Response times and memory usage
- **System Information**: Uptime, environment, version details

### Optimized Performance

- **Smart Caching**: 30-second cache for database statistics
- **Parallel Processing**: All database queries run simultaneously
- **Minimal Overhead**: Lightweight response structure
- **Fast Response**: Sub-100ms response times

## 🎯 Use Cases

### API Documentation

Perfect for generating dynamic API documentation, developer portals, or API explorers.

### System Monitoring

Monitor your API health, performance metrics, and system statistics in real-time.

### Developer Tools

Provide developers with comprehensive API information for integration and testing.

### Analytics Dashboard

Use system statistics for analytics dashboards and monitoring tools.

## 📈 Performance Benchmarks

| Endpoint        | Response Time | Database Queries | Cache Duration |
| --------------- | ------------- | ---------------- | -------------- |
| `/meta`         | 50-100ms      | 7 (parallel)     | 30s            |
| `/meta/stats`   | 20-50ms       | 7 (parallel)     | 30s            |
| `/meta/modules` | 5-10ms        | 0                | N/A            |

## 🔄 Caching Strategy

- **Stats Cache**: 30-second cache for system statistics
- **Module Info**: Static data, no caching needed
- **Performance**: Automatic cache invalidation
- **Memory Efficient**: Minimal memory footprint

## 🛠️ Technical Implementation

- **TypeScript**: Full type safety with interfaces
- **MongoDB**: Optimized queries with parallel execution
- **Express**: Lightweight routing and middleware
- **Error Handling**: Comprehensive error management
- **Performance Monitoring**: Built-in response time tracking

This meta API provides everything you need to understand and monitor your entire API system with optimal performance!
