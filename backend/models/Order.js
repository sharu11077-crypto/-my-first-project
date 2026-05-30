const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required']
  },
  orderId: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel type is required'],
    enum: ['petrol', 'diesel', 'cng', 'premium-petrol', 'premium-diesel']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1 liter'],
    max: [1000, 'Quantity cannot exceed 1000 liters']
  },
  pricePerLiter: {
    type: Number,
    required: [true, 'Price per liter is required'],
    min: [0, 'Price cannot be negative']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required']
  },
  deliveryAddress: {
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  deliveryDate: {
    type: Date,
    required: [true, 'Delivery date is required'],
    min: [Date.now, 'Delivery date cannot be in the past']
  },
  deliveryTime: {
    type: String,
    required: [true, 'Delivery time is required'],
    enum: ['morning', 'afternoon', 'evening']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'card', 'upi', 'wallet'],
    default: 'cod'
  },
  paymentId: {
    type: String,
    sparse: true
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },
  deliveryPerson: {
    name: String,
    phone: String,
    vehicle: String,
    plateNumber: String
  },
  tracking: {
    currentLocation: {
      lat: Number,
      lng: Number
    },
    estimatedDeliveryTime: Date,
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  notifications: {
    emailSent: {
      type: Boolean,
      default: false
    },
    smsSent: {
      type: Boolean,
      default: false
    },
    pushNotificationSent: {
      type: Boolean,
      default: false
    }
  },
  ratings: {
    customerRating: {
      type: Number,
      min: 1,
      max: 5
    },
    customerFeedback: String,
    deliveryRating: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web'
    },
    userAgent: String,
    ipAddress: String,
    deviceInfo: String
  }
});

orderSchema.pre('save', function(next) {
  if (this.isNew && !this.totalAmount) {
    this.totalAmount = this.quantity * this.pricePerLiter;
  }
  next();
});

orderSchema.index({ customerId: 1, orderDate: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderId: 1 }, { unique: true });
orderSchema.index({ 'deliveryAddress.coordinates': '2dsphere' });

orderSchema.methods.updateTracking = function(location, estimatedTime) {
  this.tracking.currentLocation = location;
  this.tracking.estimatedDeliveryTime = estimatedTime;
  this.tracking.lastUpdated = new Date();
  return this.save();
};

orderSchema.methods.addRating = function(customerRating, feedback) {
  this.ratings.customerRating = customerRating;
  this.ratings.customerFeedback = feedback;
  return this.save();
};

orderSchema.statics.getNearbyOrders = function(lat, lng, maxDistance = 5000) {
  return this.find({
    status: { $in: ['confirmed', 'dispatched'] },
    'deliveryAddress.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxDistance
      }
    }
  });
};

orderSchema.statics.getOrderStats = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        orderDate: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
        avgOrderValue: { $avg: '$totalAmount' },
        statusBreakdown: {
          $push: '$status'
        },
        fuelTypeBreakdown: {
          $push: '$fuelType'
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Order', orderSchema);
