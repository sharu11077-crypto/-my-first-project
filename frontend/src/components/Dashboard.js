import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    deliveredOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`/api/orders/customer/${user.id}`);
      const ordersData = response.data;
      setOrders(ordersData);
      
      // Calculate stats
      const totalOrders = ordersData.length;
      const totalSpent = ordersData
        .filter(order => order.paymentStatus === 'paid')
        .reduce((sum, order) => sum + order.totalAmount, 0);
      const pendingOrders = ordersData.filter(order => order.status === 'pending').length;
      const deliveredOrders = ordersData.filter(order => order.status === 'delivered').length;
      
      setStats({
        totalOrders,
        totalSpent,
        pendingOrders,
        deliveredOrders
      });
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
      day: 'numeric'
    });
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status}`;
  };

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="container text-center">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="container">
        <div className="card-header">
          <h2>Welcome, {user.firstName}! 👋</h2>
          <p>Manage your fuel orders and account</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '30px' }}>
        <div className="container">
          <h3>Account Information</h3>
          <div style={{ marginBottom: '15px' }}>
            <strong>Name:</strong> {user.firstName} {user.lastName}
          </div>
          <div style={{ marginBottom: '15px' }}>
            <strong>Email:</strong> {user.email}
          </div>
          <div style={{ marginBottom: '15px' }}>
            <strong>Phone:</strong> {user.phone}
          </div>
          <div style={{ marginBottom: '15px' }}>
            <strong>Address:</strong><br />
            {user.address.street}<br />
            {user.address.city}, {user.address.state} - {user.address.zipCode}
          </div>
        </div>

        <div className="container">
          <h3>Order Statistics</h3>
          <div className="grid grid-2">
            <div className="card text-center">
              <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#007bff' }}>
                {stats.totalOrders}
              </div>
              <div>Total Orders</div>
            </div>
            <div className="card text-center">
              <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#28a745' }}>
                ₹{stats.totalSpent.toFixed(2)}
              </div>
              <div>Total Spent</div>
            </div>
            <div className="card text-center">
              <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#ffc107' }}>
                {stats.pendingOrders}
              </div>
              <div>Pending Orders</div>
            </div>
            <div className="card text-center">
              <div style={{ fontSize: '2em', fontWeight: 'bold', color: '#6c757d' }}>
                {stats.deliveredOrders}
              </div>
              <div>Delivered Orders</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Recent Orders</h3>
          <Link to="/orders" className="btn btn-secondary">
            View All Orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <h4>No orders yet</h4>
            <p>Start by placing your first fuel order!</p>
            <Link to="/order" className="btn btn-primary">
              Order Fuel Now
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Order ID</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Fuel Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Quantity</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Amount</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>#{order._id.slice(-8)}</td>
                    <td style={{ padding: '12px' }}>{formatDate(order.orderDate)}</td>
                    <td style={{ padding: '12px' }}>
                      {order.fuelType.charAt(0).toUpperCase() + order.fuelType.slice(1).replace('-', ' ')}
                    </td>
                    <td style={{ padding: '12px' }}>{order.quantity}L</td>
                    <td style={{ padding: '12px' }}>₹{order.totalAmount.toFixed(2)}</td>
                    <td style={{ padding: '12px' }}>
                      <span className={getStatusClass(order.status)}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="container" style={{ marginTop: '30px' }}>
        <div className="text-center">
          <h3>Quick Actions</h3>
          <div className="grid grid-3" style={{ marginTop: '20px' }}>
            <Link to="/order" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Order Fuel
            </Link>
            <Link to="/orders" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
              View All Orders
            </Link>
            <button className="btn btn-success" style={{ cursor: 'not-allowed', opacity: '0.6' }}>
              Edit Profile (Coming Soon)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
