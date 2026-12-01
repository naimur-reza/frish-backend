# Coupon Module

This module provides comprehensive coupon management functionality for the fish site backend.

## Features

### Coupon Management

- Create, read, update, delete coupons
- Toggle coupon active/inactive status
- Get coupon statistics
- Validate coupon codes

### Coupon Validation

- Check coupon expiration dates
- Validate usage limits
- Check minimum order amounts
- Validate product/category restrictions
- Calculate discount amounts

### Order Integration

- Automatic coupon validation during order creation
- Coupon usage tracking
- Discount application to orders

## API Endpoints

### Coupon Management

- `POST /coupons` - Create new coupon
- `GET /coupons` - Get all coupons
- `GET /coupons/:id` - Get single coupon
- `PUT /coupons/:id` - Update coupon
- `DELETE /coupons/:id` - Delete coupon
- `PATCH /coupons/:id/toggle-status` - Toggle coupon status
- `GET /coupons/stats` - Get coupon statistics

### Coupon Validation

- `POST /coupons/validate` - Validate coupon code
- `POST /orders/validate-coupon` - Validate coupon for order

## Usage Examples

### Create a Coupon

```json
POST /coupons
{
  "code": "SAVE20",
  "description": "20% off on all products",
  "discountType": "percentage",
  "discountValue": 20,
  "minimumAmount": 100,
  "maximumDiscount": 50,
  "usageLimit": 100,
  "isActive": true,
  "validFrom": "2024-01-01T00:00:00.000Z",
  "validUntil": "2024-12-31T23:59:59.000Z"
}
```

### Validate Coupon

```json
POST /orders/validate-coupon
{
  "code": "SAVE20",
  "orderAmount": 150,
  "productIds": ["product_id_1", "product_id_2"],
  "categoryIds": ["category_id_1"]
}
```

### Create Order with Coupon

```json
POST /orders
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "address": "123 Main St",
  "area": "insideDhaka",
  "paymentMethod": "cod",
  "couponCode": "SAVE20",
  "shippingCost": 50,
  "products": [
    {
      "productId": "product_id_1",
      "quantity": 2,
      "cuttingOption": "cleaned"
    }
  ]
}
```

## Error Messages

The system provides detailed error messages for various validation scenarios:

- "Invalid coupon code" - Coupon doesn't exist
- "Coupon has expired" - Coupon is outside valid date range
- "Coupon usage limit has been reached" - Maximum usage exceeded
- "Minimum order amount of X is required for this coupon" - Order amount too low
- "This coupon is not applicable to the selected products" - Product restriction
- "This coupon is not applicable to the selected categories" - Category restriction

## Database Schema

The coupon model includes:

- Unique coupon codes
- Discount type (percentage/fixed)
- Discount value and limits
- Usage tracking
- Date validation
- Product/category restrictions
- Active status management
