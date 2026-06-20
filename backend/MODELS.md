# Backend Models To Be Implemented

## User Model
```javascript
// src/models/User.js
const userSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  status: { type: String, enum: ['active', 'inactive', 'banned'], default: 'active' },
  avatar: String,
  address: {
    street: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  preferences: {
    newsletter: Boolean,
    notifications: Boolean,
    darkMode: Boolean
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  lastLogin: Date
});
```

## Product Model
```javascript
// src/models/Product.js
const productSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: Number,
  category: { type: String, required: true },
  subcategory: String,
  images: [String],
  sku: { type: String, unique: true },
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: [{ type: Schema.Types.ObjectId, ref: 'Review' }],
  tags: [String],
  seller: { type: Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'inactive', 'discontinued'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
```

## Order Model
```javascript
// src/models/Order.js
const orderSchema = new Schema({
  orderNumber: { type: String, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    price: Number,
    discount: Number
  }],
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zip: String,
    country: String
  },
  billingAddress: Object,
  subtotal: Number,
  tax: Number,
  shipping: Number,
  total: Number,
  paymentMethod: String,
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  orderStatus: { 
    type: String, 
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  trackingNumber: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deliveredAt: Date
});
```

## Review Model
```javascript
// src/models/Review.js
const reviewSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true },
  comment: { type: String, required: true },
  images: [String],
  verified: { type: Boolean, default: false },
  helpful: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
```

## Category Model
```javascript
// src/models/Category.js
const categorySchema = new Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  image: String,
  parent: { type: Schema.Types.ObjectId, ref: 'Category' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});
```

## Cart Model (Optional - use session instead)
```javascript
// src/models/Cart.js
const cartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    addedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
```

## Implementation Priority

1. **Phase 1** (Current): User & Product models
2. **Phase 2**: Order & Review models
3. **Phase 3**: Cart & Category models

## Index Recommendations

```javascript
// User
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ role: 1 })

// Product
db.products.createIndex({ category: 1 })
db.products.createIndex({ sku: 1 }, { unique: true })
db.products.createIndex({ status: 1 })
db.products.createIndex({ name: "text", description: "text" })

// Order
db.orders.createIndex({ user: 1 })
db.orders.createIndex({ orderStatus: 1 })
db.orders.createIndex({ createdAt: -1 })

// Review
db.reviews.createIndex({ product: 1 })
db.reviews.createIndex({ user: 1 })
```
