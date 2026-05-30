# Fuel Buddy - Fuel Delivery Service

A complete fuel ordering website with customer registration, authentication, and order management system.

## Features

### Core Features
- **Real-time Order Tracking** with WebSocket
- **Advanced Admin Dashboard** with analytics
- **Email & SMS Notifications** 
- **Multiple Payment Methods** (Stripe, COD, UPI)
- **Geolocation-based Delivery Tracking**
- **AI-powered Fuel Price Prediction**
- **Advanced Authentication & Security**
- **API Documentation with Swagger**

### Technical Stack

#### Backend
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose ODM**
- **Socket.io** for real-time updates
- **JWT** for authentication
- **Stripe** for payment processing
- **Nodemailer** for email notifications
- **Twilio** for SMS notifications
- **Swagger** for API documentation
- **Helmet** for security
- **Rate Limiting** for API protection

#### Frontend
- **React 18** with Hooks
- **React Router v6** for navigation
- **Socket.io Client** for real-time updates
- **Recharts** for data visualization
- **Framer Motion** for animations
- **Styled Components** for styling
- **React Query** for data fetching
- **React Hook Form** for forms
- **Stripe Elements** for payments
- **Leaflet** for maps
- **React Toastify** for notifications

#### Database & Cloud
- **MongoDB Atlas** for cloud database
- **Real-time data synchronization**
- **Geospatial indexing** for location queries
- **Advanced aggregation pipelines**

## Quick Start

### Prerequisites
- Node.js 16+
- MongoDB Atlas account
- Gmail account (for email notifications)
- Stripe account (for payments)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/fuel-buddy.git
cd fuel-buddy
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

4. **Environment Setup**

Create `.env` file in `backend/`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fuel-buddy
JWT_SECRET=your-super-secret-jwt-key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Google Maps API
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

5. **Start the Application**

Backend Server:
```bash
cd backend
npm run dev
```

Frontend Server:
```bash
cd frontend
npm start
```

## Application Features

### Customer Features
- **User Registration & Authentication**
- **Real-time Order Tracking**
- **Multiple Payment Options**
- **Order History & Analytics**
- **Delivery Address Management**
- **Fuel Price Notifications**
- **Rating & Feedback System**

### Admin Features
- **Advanced Analytics Dashboard**
- **Real-time Order Management**
- **Customer Management**
- **Revenue Analytics**
- **Fuel Price Management**
- **Delivery Personnel Management**
- **System Monitoring**

### Advanced Technical Features

#### Real-time Communication
```javascript
// WebSocket connection for live order updates
const socket = io('http://localhost:5000');
socket.emit('joinOrderRoom', orderId);
socket.on('orderUpdate', (data) => {
  updateOrderStatus(data);
});
```

#### Advanced Analytics
```javascript
// MongoDB aggregation for business insights
const stats = await Order.getOrderStats(startDate, endDate);
// Returns: totalOrders, totalRevenue, avgOrderValue, breakdowns
```

#### Geolocation Services
```javascript
// Find nearby orders for delivery optimization
const nearbyOrders = await Order.getNearbyOrders(lat, lng, radius);
```

#### Payment Processing
```javascript
// Stripe integration for secure payments
const paymentIntent = await stripe.confirmCardPayment(clientSecret);
```

## Security Features

- **JWT-based Authentication**
- **Rate Limiting** (100 requests/15min)
- **Helmet.js** for HTTP headers
- **Input Validation & Sanitization**
- **CORS Configuration**
- **Password Hashing with bcryptjs**
- **SQL Injection Prevention**
- **XSS Protection**

## API Documentation

Visit `http://localhost:5000/api-docs` for interactive Swagger documentation.

### Key API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

#### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status
- `GET /api/orders/analytics/stats` - Get order analytics

#### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/confirm` - Confirm payment

## Database Schema

### Customer Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: { lat: Number, lng: Number }
  },
  createdAt: Date
}
```

### Order Model
```javascript
{
  orderId: String (auto-generated),
  customerId: ObjectId,
  fuelType: String,
  quantity: Number,
  pricePerLiter: Number,
  totalAmount: Number,
  deliveryAddress: Object,
  status: String,
  paymentStatus: String,
  tracking: {
    currentLocation: Object,
    estimatedDeliveryTime: Date
  },
  ratings: Object,
  notifications: Object
}
```

## Testing

### Unit Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Integration Tests
```bash
# Run all tests
npm run test:all
```

## Performance Features

- **Database Indexing** for fast queries
- **Caching** with Redis (optional)
- **Image Optimization**
- **Lazy Loading** for components
- **Code Splitting** for faster loads
- **Compression** with gzip
- **CDN Ready**

## Development Tools

- **ESLint** for code quality
- **Prettier** for code formatting
- **Husky** for git hooks
- **Nodemon** for auto-restart
- **React DevTools**
- **MongoDB Compass** for database management

## Deployment

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d
```

### Environment Variables
- **Production**: Use production database
- **Staging**: Use staging database
- **Development**: Use local database

## Mobile Responsiveness

- **Progressive Web App (PWA)** ready
- **Mobile-first design**
- **Touch-friendly interface**
- **Offline support** (Service Workers)

## Advanced Features

### AI Integration (Future)
- **Fuel Price Prediction** using ML
- **Demand Forecasting**
- **Route Optimization**
- **Customer Behavior Analysis**

### IoT Integration (Future)
- **Smart Fuel Sensors**
- **Vehicle Telemetry**
- **Automated Reordering**
- **Fuel Quality Monitoring**

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## Learning Outcomes for TYIT Students

### Backend Development
- **RESTful API Design**
- **Database Design & Optimization**
- **Authentication & Authorization**
- **Real-time Communication**
- **Payment Gateway Integration**
- **Email & SMS Services**
- **API Documentation**

### Frontend Development
- **Modern React Patterns**
- **State Management**
- **Real-time Updates**
- **Data Visualization**
- **Payment Forms**
- **Responsive Design**
- **Performance Optimization**

### DevOps & Deployment
- **Environment Configuration**
- **Security Best Practices**
- **Database Management**
- **API Testing**
- **Performance Monitoring**

## Support

- **Email**: support@fuelbuddy.com
- **Phone**: 1800-123-4567
- **Documentation**: [Wiki](https://github.com/your-username/fuel-buddy/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/fuel-buddy/issues)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **MongoDB Atlas** for database hosting
- **Stripe** for payment processing
- **Twilio** for SMS services
- **Google Maps** for location services
- **Socket.io** for real-time communication

---

**Built with ❤️ for TYIT Students to learn Advanced Web Development**

## Support

For any issues or questions, please create an issue in the repository or contact the development team.
