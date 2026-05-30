import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const OrderFuel = () => {
  const { user } = useAuth();
  const [fuelPrices, setFuelPrices] = useState({});
  const [formData, setFormData] = useState({
    fuelType: 'petrol',
    quantity: '',
    deliveryAddress: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || ''
    },
    deliveryDate: '',
    deliveryTime: 'morning',
    specialInstructions: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFuelPrices();
  }, []);

  const fetchFuelPrices = async () => {
    try {
      const response = await axios.get('/api/orders/prices');
      setFuelPrices(response.data);
    } catch (error) {
      console.error('Error fetching fuel prices:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('deliveryAddress.')) {
      const addressField = name.split('.')[1];
      setFormData({
        ...formData,
        deliveryAddress: {
          ...formData.deliveryAddress,
          [addressField]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const calculateTotal = () => {
    const price = fuelPrices[formData.fuelType] || 0;
    const quantity = parseFloat(formData.quantity) || 0;
    return (price * quantity).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const pricePerLiter = fuelPrices[formData.fuelType] || 95.50;
      const orderData = {
        customerId: user.id,
        fuelType: formData.fuelType,
        quantity: parseFloat(formData.quantity),
        pricePerLiter: pricePerLiter,
        totalAmount: parseFloat(formData.quantity) * pricePerLiter,
        deliveryAddress: formData.deliveryAddress,
        deliveryDate: formData.deliveryDate,
        deliveryTime: formData.deliveryTime,
        specialInstructions: formData.specialInstructions
      };

      const response = await axios.post('/api/orders', orderData);
      setSuccess('Order placed successfully! Order ID: ' + response.data.order._id);
      
      // Reset form
      setFormData({
        ...formData,
        quantity: '',
        deliveryDate: '',
        specialInstructions: ''
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to place order');
    }
    
    setLoading(false);
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="container">
      <div className="card-header">
        <h2>Order Fuel</h2>
        <p>Get fuel delivered to your location</p>
      </div>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <div className="grid grid-2">
        <div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fuelType">Fuel Type</label>
              <select
                id="fuelType"
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                required
              >
                <option value="petrol">Petrol - ₹{fuelPrices.petrol || '95.50'}/L</option>
                <option value="diesel">Diesel - ₹{fuelPrices.diesel || '87.30'}/L</option>
                <option value="cng">CNG - ₹{fuelPrices.cng || '45.20'}/L</option>
                <option value="premium-petrol">Premium Petrol - ₹{fuelPrices['premium-petrol'] || '105.80'}/L</option>
                <option value="premium-diesel">Premium Diesel - ₹{fuelPrices['premium-diesel'] || '97.60'}/L</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="quantity">Quantity (Liters)</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
                min="1"
                max="1000"
                step="0.1"
                placeholder="Enter quantity in liters"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="street">Delivery Address</label>
              <input
                type="text"
                id="street"
                name="deliveryAddress.street"
                value={formData.deliveryAddress.street}
                onChange={handleChange}
                required
                placeholder="Street address"
              />
            </div>
            
            <div className="grid grid-3">
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  name="deliveryAddress.city"
                  value={formData.deliveryAddress.city}
                  onChange={handleChange}
                  required
                  placeholder="City"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  name="deliveryAddress.state"
                  value={formData.deliveryAddress.state}
                  onChange={handleChange}
                  required
                  placeholder="State"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="zipCode">Zip Code</label>
                <input
                  type="text"
                  id="zipCode"
                  name="deliveryAddress.zipCode"
                  value={formData.deliveryAddress.zipCode}
                  onChange={handleChange}
                  required
                  placeholder="Zip code"
                />
              </div>
            </div>
            
            <div className="grid grid-2">
              <div className="form-group">
                <label htmlFor="deliveryDate">Delivery Date</label>
                <input
                  type="date"
                  id="deliveryDate"
                  name="deliveryDate"
                  value={formData.deliveryDate}
                  onChange={handleChange}
                  required
                  min={getMinDate()}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="deliveryTime">Preferred Time</label>
                <select
                  id="deliveryTime"
                  name="deliveryTime"
                  value={formData.deliveryTime}
                  onChange={handleChange}
                  required
                >
                  <option value="morning">Morning (8AM - 12PM)</option>
                  <option value="afternoon">Afternoon (12PM - 4PM)</option>
                  <option value="evening">Evening (4PM - 8PM)</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="specialInstructions">Special Instructions (Optional)</label>
              <textarea
                id="specialInstructions"
                name="specialInstructions"
                value={formData.specialInstructions}
                onChange={handleChange}
                rows="3"
                placeholder="Any special delivery instructions..."
              ></textarea>
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>
        </div>
        
        <div>
          <div className="card">
            <div className="card-header">
              <h3>Order Summary</h3>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Fuel Type:</strong> {formData.fuelType.charAt(0).toUpperCase() + formData.fuelType.slice(1).replace('-', ' ')}
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Price per Liter:</strong> ₹{fuelPrices[formData.fuelType] || '0.00'}
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Quantity:</strong> {formData.quantity || '0'} Liters
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Delivery Date:</strong> {formData.deliveryDate || 'Not selected'}
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Delivery Time:</strong> {formData.deliveryTime.charAt(0).toUpperCase() + formData.deliveryTime.slice(1)}
            </div>
            
            <hr style={{ margin: '20px 0' }} />
            
            <div style={{ fontSize: '1.2em', fontWeight: 'bold' }}>
              Total Amount: ₹{calculateTotal()}
            </div>
            
            <div style={{ marginTop: '20px', fontSize: '0.9em', color: '#666' }}>
              <p>* Payment will be collected upon delivery</p>
              <p>* Delivery charges may apply for orders below 50 liters</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderFuel;
