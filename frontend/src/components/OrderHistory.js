import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const OrderHistory = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`/api/orders/customer/${user.id}`);
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status}`;
  };

  const cancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        await axios.delete(`/api/orders/${orderId}`);
        fetchOrders(); // Refresh orders
        alert('Order cancelled successfully');
      } catch (error) {
        alert('Failed to cancel order: ' + (error.response?.data?.message || 'Unknown error'));
      }
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = searchTerm === '' || 
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.fuelType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalOrders = orders.length;
  const totalAmount = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  if (loading) {
    return (
      <div className="container text-center">
        <h2>Loading order history...</h2>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card-header">
        <h2>Order History</h2>
        <p>View and manage all your fuel orders</p>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h4>Summary</h4>
          <div style={{ marginBottom: '10px' }}>
            <strong>Total Orders:</strong> {totalOrders}
          </div>
          <div>
            <strong>Total Amount:</strong> ₹{totalAmount.toFixed(2)}
          </div>
        </div>
        
        <div className="card">
          <h4>Filters</h4>
          <div className="form-group">
            <label htmlFor="filter">Filter by Status</label>
            <select
              id="filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ marginBottom: '10px' }}
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="search">Search Orders</label>
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Order ID or Fuel Type"
            />
          </div>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center" style={{ padding: '40px' }}>
          <h4>No orders found</h4>
          <p>
            {searchTerm || filter !== 'all' 
              ? 'Try adjusting your filters or search terms' 
              : 'You haven\'t placed any orders yet'}
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
            <thead style={{ backgroundColor: '#f8f9fa' }}>
              <tr>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Order ID</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Date</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Fuel Type</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Quantity</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Price/L</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Total Amount</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Delivery Date</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Status</th>
                <th style={{ padding: '15px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order._id} style={{ borderBottom: '1px solid #dee2e6', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '15px' }}>
                    <strong>#{order._id.slice(-8)}</strong>
                  </td>
                  <td style={{ padding: '15px' }}>{formatDate(order.orderDate)}</td>
                  <td style={{ padding: '15px' }}>
                    {order.fuelType.charAt(0).toUpperCase() + order.fuelType.slice(1).replace('-', ' ')}
                  </td>
                  <td style={{ padding: '15px' }}>{order.quantity}L</td>
                  <td style={{ padding: '15px' }}>₹{order.pricePerLiter.toFixed(2)}</td>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>₹{order.totalAmount.toFixed(2)}</td>
                  <td style={{ padding: '15px' }}>{formatDate(order.deliveryDate)}</td>
                  <td style={{ padding: '15px' }}>
                    <span className={getStatusClass(order.status)}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: '15px' }}>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => cancelOrder(order._id)}
                        className="btn btn-danger"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                      >
                        Cancel
                      </button>
                    )}
                    {order.status === 'delivered' && (
                      <button
                        className="btn btn-success"
                        style={{ padding: '5px 10px', fontSize: '12px', cursor: 'not-allowed', opacity: '0.6' }}
                        disabled
                      >
                        Completed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '30px', textAlign: 'center' }}>
        <p>
          Need more fuel?{' '}
          <a href="/order" style={{ color: '#007bff', textDecoration: 'none' }}>
            Place a new order
          </a>
        </p>
      </div>
    </div>
  );
};

export default OrderHistory;
