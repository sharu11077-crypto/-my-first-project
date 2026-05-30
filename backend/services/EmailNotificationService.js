const nodemailer = require('nodemailer');

class EmailNotificationService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendOrderConfirmation(orderDetails, customerEmail) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: customerEmail,
        subject: `🚀 Fuel Buddy - Order Confirmation #${orderDetails.orderId}`,
        html: this.generateOrderConfirmationTemplate(orderDetails),
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Order confirmation email sent to ${customerEmail}`);
    } catch (error) {
      console.error('Error sending order confirmation email:', error);
    }
  }

  async sendOrderStatusUpdate(orderDetails, customerEmail) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: customerEmail,
        subject: `⛽ Fuel Buddy - Order Status Update #${orderDetails.orderId}`,
        html: this.generateStatusUpdateTemplate(orderDetails),
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Order status update email sent to ${customerEmail}`);
    } catch (error) {
      console.error('Error sending status update email:', error);
    }
  }

  async sendDeliveryNotification(orderDetails, customerEmail) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: customerEmail,
        subject: `🚚 Fuel Buddy - Your Fuel is on the way! #${orderDetails.orderId}`,
        html: this.generateDeliveryNotificationTemplate(orderDetails),
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Delivery notification email sent to ${customerEmail}`);
    } catch (error) {
      console.error('Error sending delivery notification email:', error);
    }
  }

  generateOrderConfirmationTemplate(order) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Fuel Buddy - Order Confirmation</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .order-details {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
          }
          .detail-row:last-child {
            border-bottom: none;
            font-weight: bold;
            color: #667eea;
          }
          .status-badge {
            display: inline-block;
            background: #28a745;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 600;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 0.9rem;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: 600;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>⛽ Fuel Buddy</h1>
          <h2>Order Confirmed!</h2>
        </div>
        
        <div class="content">
          <p>Dear ${order.customerName},</p>
          <p>Thank you for choosing Fuel Buddy! Your order has been confirmed and is being processed.</p>
          
          <div class="order-details">
            <h3>📋 Order Details</h3>
            <div class="detail-row">
              <span>Order ID:</span>
              <span><strong>${order.orderId}</strong></span>
            </div>
            <div class="detail-row">
              <span>Fuel Type:</span>
              <span>${order.fuelType}</span>
            </div>
            <div class="detail-row">
              <span>Quantity:</span>
              <span>${order.quantity} Liters</span>
            </div>
            <div class="detail-row">
              <span>Price per Liter:</span>
              <span>₹${order.pricePerLiter}</span>
            </div>
            <div class="detail-row">
              <span>Delivery Date:</span>
              <span>${new Date(order.deliveryDate).toLocaleDateString()}</span>
            </div>
            <div class="detail-row">
              <span>Delivery Time:</span>
              <span>${order.deliveryTime}</span>
            </div>
            <div class="detail-row">
              <span>Total Amount:</span>
              <span>₹${order.totalAmount}</span>
            </div>
          </div>
          
          <div style="text-align: center;">
            <span class="status-badge">✓ Confirmed</span>
          </div>
          
          <p style="text-align: center;">
            <a href="http://localhost:3000/track/${order.orderId}" class="cta-button">
              🚚 Track Your Order
            </a>
          </p>
          
          <p><strong>Delivery Address:</strong></p>
          <p>${order.deliveryAddress.street},<br>
          ${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.zipCode}</p>
          
          ${order.specialInstructions ? `
          <p><strong>Special Instructions:</strong></p>
          <p>${order.specialInstructions}</p>
          ` : ''}
        </div>
        
        <div class="footer">
          <p>Need help? Contact us at support@fuelbuddy.com | Call: 1800-123-4567</p>
          <p>© 2024 Fuel Buddy. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;
  }

  generateStatusUpdateTemplate(order) {
    const statusMessages = {
      'confirmed': 'Your order has been confirmed and is being prepared for delivery.',
      'dispatched': 'Your order has been dispatched and is on the way!',
      'delivered': 'Your order has been successfully delivered. Thank you for choosing Fuel Buddy!',
      'cancelled': 'Your order has been cancelled. If you did not request this, please contact our support team.'
    };

    const statusColors = {
      'confirmed': '#28a745',
      'dispatched': '#007bff',
      'delivered': '#28a745',
      'cancelled': '#dc3545'
    };

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Fuel Buddy - Order Status Update</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .status-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            text-align: center;
            margin: 20px 0;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .status-badge {
            display: inline-block;
            background: ${statusColors[order.status]};
            color: white;
            padding: 10px 25px;
            border-radius: 25px;
            font-size: 1.1rem;
            font-weight: 600;
            margin: 15px 0;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 0.9rem;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: 600;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>⛽ Fuel Buddy</h1>
          <h2>Order Status Update</h2>
        </div>
        
        <div class="content">
          <p>Dear ${order.customerName},</p>
          
          <div class="status-card">
            <h3>Order #${order.orderId}</h3>
            <div class="status-badge">
              ${order.status.toUpperCase()}
            </div>
            <p>${statusMessages[order.status]}</p>
          </div>
          
          <p style="text-align: center;">
            <a href="http://localhost:3000/track/${order.orderId}" class="cta-button">
              🚚 Track Your Order
            </a>
          </p>
        </div>
        
        <div class="footer">
          <p>Need help? Contact us at support@fuelbuddy.com | Call: 1800-123-4567</p>
          <p>© 2024 Fuel Buddy. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;
  }

  generateDeliveryNotificationTemplate(order) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Fuel Buddy - Your Fuel is on the way!</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .delivery-info {
            background: white;
            padding: 25px;
            border-radius: 10px;
            margin: 20px 0;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .info-row {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
          }
          .info-icon {
            font-size: 1.5rem;
            margin-right: 15px;
            color: #28a745;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 0.9rem;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 25px;
            font-weight: 600;
            margin: 20px 0;
          }
          .eta-banner {
            background: #e8f5e8;
            border-left: 4px solid #28a745;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🚚 Fuel Buddy</h1>
          <h2>Your Fuel is on the way!</h2>
        </div>
        
        <div class="content">
          <p>Dear ${order.customerName},</p>
          <p>Great news! Your fuel order has been dispatched and is currently on the way to your location.</p>
          
          <div class="eta-banner">
            <strong>📍 Estimated Arrival:</strong> ${order.estimatedDeliveryTime || '30-45 minutes'}
          </div>
          
          <div class="delivery-info">
            <h3>📋 Delivery Information</h3>
            <div class="info-row">
              <span class="info-icon">👤</span>
              <div>
                <strong>Delivery Person:</strong> ${order.deliveryPerson?.name || 'Raj Kumar'}
              </div>
            </div>
            <div class="info-row">
              <span class="info-icon">📞</span>
              <div>
                <strong>Contact:</strong> ${order.deliveryPerson?.phone || '+91 98765 43210'}
              </div>
            </div>
            <div class="info-row">
              <span class="info-icon">🏍️</span>
              <div>
                <strong>Vehicle:</strong> ${order.deliveryPerson?.vehicle || 'Honda Activa'}
              </div>
            </div>
            <div class="info-row">
              <span class="info-icon">📍</span>
              <div>
                <strong>Delivery Address:</strong><br>
                ${order.deliveryAddress.street}, ${order.deliveryAddress.city}, 
                ${order.deliveryAddress.state} - ${order.deliveryAddress.zipCode}
              </div>
            </div>
          </div>
          
          <p style="text-align: center;">
            <a href="http://localhost:3000/track/${order.orderId}" class="cta-button">
              🗺️ Track Live Location
            </a>
          </p>
          
          <p><strong>Important:</strong> Please keep your phone handy as the delivery person may call you upon arrival.</p>
        </div>
        
        <div class="footer">
          <p>Need help? Contact us at support@fuelbuddy.com | Call: 1800-123-4567</p>
          <p>© 2024 Fuel Buddy. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;
  }
}

module.exports = EmailNotificationService;
