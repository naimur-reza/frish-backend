# Checkout Form Validation Guide

This guide provides comprehensive Zod validation schemas for all checkout form scenarios in your fish site backend.

## 🛒 Available Validation Schemas

### 1. **Complete Checkout Validation**

```typescript
checkoutValidation
```

**Use Case**: Full checkout process with all customer information
**Fields**: Customer info, cart, payment, shipping, order summary

### 2. **Quick Checkout Validation**

```typescript
quickCheckoutValidation
```

**Use Case**: Streamlined checkout for returning customers
**Fields**: Essential customer info, products, payment method

### 3. **Guest Checkout Validation**

```typescript
guestCheckoutValidation
```

**Use Case**: Checkout without user account
**Fields**: Guest information, products, payment method

### 4. **Express Checkout Validation**

```typescript
expressCheckoutValidation
```

**Use Case**: Returning customers with saved information
**Fields**: User ID, products, payment method

## 📋 Validation Features

### **Customer Information Validation**

- **Name**: 2-50 characters, letters and spaces only
- **Email**: Valid email format, max 100 characters
- **Phone**: 10-15 digits, supports international formats
- **Address**: 10-200 characters, trimmed whitespace
- **Area**: Inside/Outside Dhaka selection

### **Product Validation**

- **Product ID**: Valid MongoDB ObjectId
- **Quantity**: 1-100 whole numbers only
- **Cutting Option**: Whole, cleaned, or cut pieces
- **Cart Limits**: 1-20 different products

### **Payment Validation**

- **Payment Method**: COD or Online payment
- **Coupon Code**: 3-20 characters, uppercase alphanumeric
- **Amount Validation**: Automatic total calculation verification

### **Advanced Validation Rules**

#### **Total Amount Verification**

```typescript
// Automatically validates that:
// total = subTotal + shippingCost - discount - couponDiscount
```

#### **Coupon Code Format**

```typescript
// Only allows: A-Z, 0-9, hyphens, underscores
// Automatically converts to uppercase
```

#### **Phone Number Formatting**

```typescript
// Accepts: +8801234567890, (123) 456-7890, 123-456-7890
// Automatically removes spaces
```

#### **Email Normalization**

```typescript
// Converts to lowercase automatically
// Validates proper email format
```

## 🚀 Usage Examples

### **Complete Checkout**

```typescript
// POST /api/v1/orders/checkout
{
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+8801234567890",
    "address": "123 Main Street, Dhaka",
    "area": "insideDhaka"
  },
  "cart": {
    "products": [
      {
        "productId": "64a1b2c3d4e5f6789012345",
        "quantity": 2,
        "cuttingOption": "cleaned"
      }
    ]
  },
  "payment": {
    "paymentMethod": "cod",
    "couponCode": "SAVE20"
  },
  "shipping": {
    "shippingCost": 50,
    "area": "insideDhaka"
  },
  "summary": {
    "subTotal": 200,
    "discount": 0,
    "couponDiscount": 40,
    "shippingCost": 50,
    "total": 210
  }
}
```

### **Quick Checkout**

```typescript
// POST /api/v1/orders/quick-checkout
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+8801234567890",
  "address": "123 Main Street, Dhaka",
  "area": "insideDhaka",
  "paymentMethod": "cod",
  "products": [
    {
      "productId": "64a1b2c3d4e5f6789012345",
      "quantity": 2,
      "cuttingOption": "cleaned"
    }
  ],
  "couponCode": "SAVE20"
}
```

### **Guest Checkout**

```typescript
// POST /api/v1/orders/guest-checkout
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "01712345678",
  "address": "456 Park Avenue, Chittagong",
  "area": "outsideDhaka",
  "paymentMethod": "online",
  "products": [
    {
      "productId": "64a1b2c3d4e5f6789012345",
      "quantity": 1
    }
  ]
}
```

### **Express Checkout**

```typescript
// POST /api/v1/orders/express-checkout
{
  "userId": "64a1b2c3d4e5f6789012345",
  "products": [
    {
      "productId": "64a1b2c3d4e5f6789012345",
      "quantity": 2,
      "cuttingOption": "whole"
    }
  ],
  "paymentMethod": "cod",
  "couponCode": "WELCOME10"
}
```

## ⚡ Performance Optimizations

### **Validation Caching**

- Schema compilation cached for better performance
- Reusable validation instances
- Minimal memory footprint

### **Error Handling**

- Detailed error messages for each field
- Path-specific error reporting
- User-friendly validation feedback

### **Data Transformation**

- Automatic data cleaning and formatting
- Type coercion where appropriate
- Consistent data structure output

## 🔧 Integration with Routes

### **Order Routes**

```typescript
import {
  checkoutValidation,
  quickCheckoutValidation,
  guestCheckoutValidation,
  expressCheckoutValidation
} from './checkout.validation'

// Complete checkout
router.post(
  '/checkout',
  validateRequest(checkoutValidation),
  OrderController.createOrder
)

// Quick checkout
router.post(
  '/quick-checkout',
  validateRequest(quickCheckoutValidation),
  OrderController.quickCheckout
)

// Guest checkout
router.post(
  '/guest-checkout',
  validateRequest(guestCheckoutValidation),
  OrderController.guestCheckout
)

// Express checkout
router.post(
  '/express-checkout',
  validateRequest(expressCheckoutValidation),
  OrderController.expressCheckout
)
```

## 📊 Validation Error Examples

### **Invalid Customer Information**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "name",
      "message": "Name can only contain letters and spaces"
    },
    {
      "field": "email",
      "message": "Invalid email format"
    },
    {
      "field": "phone",
      "message": "Phone number must be at least 10 digits"
    }
  ]
}
```

### **Invalid Product Information**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "products[0].quantity",
      "message": "Quantity must be at least 1"
    },
    {
      "field": "products[0].productId",
      "message": "Invalid ObjectId format"
    }
  ]
}
```

### **Invalid Coupon Code**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "couponCode",
      "message": "Coupon code can only contain uppercase letters, numbers, hyphens, and underscores"
    }
  ]
}
```

## 🎯 Best Practices

### **Frontend Integration**

1. **Real-time Validation**: Validate fields as user types
2. **Error Display**: Show specific error messages for each field
3. **Data Formatting**: Format phone numbers and emails automatically
4. **Coupon Validation**: Validate coupon codes before submission

### **Backend Integration**

1. **Middleware**: Use validation middleware for all checkout routes
2. **Error Handling**: Return detailed validation errors
3. **Data Transformation**: Let Zod handle data cleaning
4. **Type Safety**: Use validated data with full TypeScript support

### **Security Considerations**

1. **Input Sanitization**: All inputs are automatically sanitized
2. **Length Limits**: Prevent buffer overflow attacks
3. **Format Validation**: Ensure data integrity
4. **SQL Injection**: MongoDB ObjectId validation prevents injection

This comprehensive validation system ensures data integrity, security, and excellent user experience for your fish site checkout process!
