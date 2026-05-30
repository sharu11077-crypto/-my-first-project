import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { motion } from 'framer-motion';
import { FaUsers, FaGasPump, FaDollarSign, FaChartLine, FaTruck, FaClock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import styled from 'styled-components';

const DashboardContainer = styled.div`
  padding: 20px;
  background: #f8f9fa;
  min-height: 100vh;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  
  h1 {
    color: #2c3e50;
    font-size: 2.5rem;
    font-weight: 700;
  }
  
  .date-range {
    display: flex;
    gap: 10px;
    
    select {
      padding: 8px 15px;
      border: 2px solid #e1e8ed;
      border-radius: 8px;
      background: white;
      color: #2c3e50;
      font-weight: 600;
      cursor: pointer;
      
      &:focus {
        outline: none;
        border-color: #3498db;
      }
    }
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled(motion.div)`
  background: white;
  padding: 25px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.08);
  border-left: 4px solid ${props => props.color};
  
  .stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    
    .icon {
      font-size: 2rem;
      color: ${props => props.color};
      opacity: 0.8;
    }
    
    .title {
      font-size: 0.9rem;
      color: #7f8c8d;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  }
  
  .stat-value {
    font-size: 2.2rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 10px;
  }
  
  .stat-change {
    font-size: 0.85rem;
    font-weight: 600;
    
    &.positive {
      color: #27ae60;
    }
    
    &.negative {
      color: #e74c3c;
    }
  }
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 25px;
  margin-bottom: 30px;
`;

const ChartCard = styled(motion.div)`
  background: white;
  padding: 25px;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.08);
  
  h3 {
    color: #2c3e50;
    margin-bottom: 20px;
    font-size: 1.3rem;
    font-weight: 600;
  }
`;

const OrdersTable = styled.div`
  background: white;
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.08);
  overflow: hidden;
  
  h3 {
    padding: 20px 25px;
    color: #2c3e50;
    font-size: 1.3rem;
    font-weight: 600;
    border-bottom: 1px solid #ecf0f1;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    
    th {
      background: #f8f9fa;
      padding: 15px;
      text-align: left;
      font-weight: 600;
      color: #7f8c8d;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    td {
      padding: 15px;
      border-bottom: 1px solid #ecf0f1;
      color: #2c3e50;
      
      .status-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        
        &.pending {
          background: #fff3cd;
          color: #856404;
        }
        
        &.confirmed {
          background: #d1ecf1;
          color: #0c5460;
        }
        
        &.dispatched {
          background: #cce5ff;
          color: #004085;
        }
        
        &.delivered {
          background: #d4edda;
          color: #155724;
        }
        
        &.cancelled {
          background: #f8d7da;
          color: #721c24;
        }
      }
    }
    
    tr:hover {
      background: #f8f9fa;
    }
  }
`;

const COLORS = ['#3498db', '#e74c3c', '#f39c12', '#27ae60', '#9b59b6'];

const AdvancedAdminDashboard = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeUsers: 0,
    avgOrderValue: 0
  });
  const [ordersData, setOrdersData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [fuelTypeData, setFuelTypeData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    // Simulate API calls with mock data
    const mockStats = {
      totalRevenue: 245678,
      totalOrders: 1234,
      activeUsers: 892,
      avgOrderValue: 199.2
    };
    setStats(mockStats);

    const mockOrdersData = [
      { date: 'Mon', orders: 45, revenue: 8900 },
      { date: 'Tue', orders: 52, revenue: 10200 },
      { date: 'Wed', orders: 48, revenue: 9400 },
      { date: 'Thu', orders: 61, revenue: 12100 },
      { date: 'Fri', orders: 58, revenue: 11500 },
      { date: 'Sat', orders: 72, revenue: 14800 },
      { date: 'Sun', orders: 65, revenue: 13200 }
    ];
    setOrdersData(mockOrdersData);

    const mockRevenueData = [
      { month: 'Jan', revenue: 45000, orders: 234 },
      { month: 'Feb', revenue: 52000, orders: 267 },
      { month: 'Mar', revenue: 48000, orders: 245 },
      { month: 'Apr', revenue: 61000, orders: 312 },
      { month: 'May', revenue: 58000, orders: 298 },
      { month: 'Jun', revenue: 67000, orders: 345 }
    ];
    setRevenueData(mockRevenueData);

    const mockFuelTypeData = [
      { name: 'Petrol', value: 45, amount: 45000 },
      { name: 'Diesel', value: 30, amount: 30000 },
      { name: 'CNG', value: 15, amount: 15000 },
      { name: 'Premium Petrol', value: 7, amount: 7000 },
      { name: 'Premium Diesel', value: 3, amount: 3000 }
    ];
    setFuelTypeData(mockFuelTypeData);

    const mockRecentOrders = [
      { id: 'ORD001', customer: 'Rahul Sharma', fuel: 'Petrol', quantity: '25L', amount: 2387, status: 'delivered', date: '2024-03-01' },
      { id: 'ORD002', customer: 'Priya Patel', fuel: 'Diesel', quantity: '40L', amount: 3492, status: 'dispatched', date: '2024-03-01' },
      { id: 'ORD003', customer: 'Amit Kumar', fuel: 'CNG', quantity: '20kg', amount: 904, status: 'confirmed', date: '2024-03-01' },
      { id: 'ORD004', customer: 'Sneha Reddy', fuel: 'Premium Petrol', quantity: '30L', amount: 3174, status: 'pending', date: '2024-03-01' },
      { id: 'ORD005', customer: 'Vijay Singh', fuel: 'Diesel', quantity: '50L', amount: 4365, status: 'delivered', date: '2024-02-29' }
    ];
    setRecentOrders(mockRecentOrders);
  }, [timeRange]);

  const statCards = [
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      change: '+12.5%',
      positive: true,
      icon: FaDollarSign,
      color: '#27ae60'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      change: '+8.2%',
      positive: true,
      icon: FaGasPump,
      color: '#3498db'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers.toLocaleString(),
      change: '+5.7%',
      positive: true,
      icon: FaUsers,
      color: '#e74c3c'
    },
    {
      title: 'Avg Order Value',
      value: `₹${stats.avgOrderValue}`,
      change: '-2.1%',
      positive: false,
      icon: FaChartLine,
      color: '#f39c12'
    }
  ];

  return (
    <DashboardContainer>
      <Header>
        <h1>📊 Advanced Analytics Dashboard</h1>
        <div className="date-range">
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </Header>

      <StatsGrid>
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <StatCard
              key={index}
              color={card.color}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="stat-header">
                <div className="title">{card.title}</div>
                <Icon className="icon" />
              </div>
              <div className="stat-value">{card.value}</div>
              <div className={`stat-change ${card.positive ? 'positive' : 'negative'}`}>
                {card.change} from last period
              </div>
            </StatCard>
          );
        })}
      </StatsGrid>

      <ChartsGrid>
        <ChartCard
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3>📈 Weekly Orders Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={ordersData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="orders" stroke="#3498db" fill="#3498db" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3>💰 Revenue Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#27ae60" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3>⛽ Fuel Type Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={fuelTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {fuelTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3>📊 Monthly Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#e74c3c" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </ChartsGrid>

      <OrdersTable
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <h3>📋 Recent Orders</h3>
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Fuel Type</th>
              <th>Quantity</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order, index) => (
              <tr key={index}>
                <td>{order.id}</td>
                <td>{order.customer}</td>
                <td>{order.fuel}</td>
                <td>{order.quantity}</td>
                <td>₹{order.amount}</td>
                <td>
                  <span className={`status-badge ${order.status}`}>
                    {order.status}
                  </span>
                </td>
                <td>{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </OrdersTable>
    </DashboardContainer>
  );
};

export default AdvancedAdminDashboard;
