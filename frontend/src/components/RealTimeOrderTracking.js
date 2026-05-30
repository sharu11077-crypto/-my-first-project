import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaTruck, FaBox, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import styled from 'styled-components';

const TrackingContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  color: white;
`;

const TrackingHeader = styled.div`
  text-align: center;
  margin-bottom: 30px;
  
  h2 {
    font-size: 2.5rem;
    margin-bottom: 10px;
    font-weight: 700;
  }
  
  .order-id {
    font-size: 1.1rem;
    opacity: 0.9;
    font-family: 'Courier New', monospace;
  }
`;

const TrackingSteps = styled.div`
  display: flex;
  justify-content: space-between;
  position: relative;
  margin: 40px 0;
  
  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 4px;
    background: rgba(255,255,255,0.3);
    transform: translateY(-50%);
    z-index: 1;
  }
  
  .progress-line {
    position: absolute;
    top: 50%;
    left: 0;
    height: 4px;
    background: linear-gradient(90deg, #4CAF50, #8BC34A);
    transform: translateY(-50%);
    z-index: 2;
    transition: width 0.5s ease;
  }
`;

const Step = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 3;
  width: 80px;
  
  .step-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    margin-bottom: 10px;
    transition: all 0.3s ease;
    
    &.completed {
      background: #4CAF50;
      box-shadow: 0 0 20px rgba(76, 175, 80, 0.6);
    }
    
    &.current {
      background: #FF9800;
      box-shadow: 0 0 20px rgba(255, 152, 0, 0.6);
      animation: pulse 2s infinite;
    }
    
    &.pending {
      background: rgba(255,255,255,0.3);
    }
  }
  
  .step-label {
    text-align: center;
    font-size: 0.9rem;
    font-weight: 600;
  }
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
`;

const DeliveryInfo = styled.div`
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 20px;
  margin-top: 30px;
  
  .info-row {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    
    .icon {
      margin-right: 15px;
      font-size: 1.2rem;
    }
    
    .label {
      font-weight: 600;
      margin-right: 10px;
      min-width: 100px;
    }
    
    .value {
      opacity: 0.9;
    }
  }
`;

const MapPlaceholder = styled.div`
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 40px;
  text-align: center;
  margin-top: 20px;
  
  .map-icon {
    font-size: 3rem;
    margin-bottom: 15px;
  }
`;

const RealTimeOrderTracking = ({ orderId, initialStatus }) => {
  const [orderStatus, setOrderStatus] = useState(initialStatus || 'pending');
  const [socket, setSocket] = useState(null);
  const [estimatedDelivery, setEstimatedDelivery] = useState(null);
  const [deliveryPerson, setDeliveryPerson] = useState(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.emit('joinOrderRoom', orderId);

    newSocket.on('orderUpdate', (data) => {
      setOrderStatus(data.status);
      
      // Simulate delivery person assignment
      if (data.status === 'dispatched') {
        setDeliveryPerson({
          name: 'Raj Kumar',
          phone: '+91 98765 43210',
          vehicle: 'Honda Activa',
          plateNumber: 'MH 12 AB 1234'
        });
        setEstimatedDelivery(new Date(Date.now() + 30 * 60 * 1000)); // 30 mins from now
      }
    });

    return () => newSocket.close();
  }, [orderId]);

  const getStepStatus = (step) => {
    const statusFlow = ['pending', 'confirmed', 'dispatched', 'delivered'];
    const currentIndex = statusFlow.indexOf(orderStatus);
    const stepIndex = statusFlow.indexOf(step);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  const getProgressWidth = () => {
    const statusFlow = ['pending', 'confirmed', 'dispatched', 'delivered'];
    const currentIndex = statusFlow.indexOf(orderStatus);
    return ((currentIndex + 1) / statusFlow.length) * 100;
  };

  const steps = [
    { key: 'pending', label: 'Order Placed', icon: FaClock },
    { key: 'confirmed', label: 'Confirmed', icon: FaCheckCircle },
    { key: 'dispatched', label: 'On the way', icon: FaTruck },
    { key: 'delivered', label: 'Delivered', icon: FaBox }
  ];

  return (
    <TrackingContainer>
      <TrackingHeader>
        <h2>Real-Time Order Tracking</h2>
        <div className="order-id">Order ID: {orderId}</div>
      </TrackingHeader>

      <TrackingSteps>
        <div 
          className="progress-line" 
          style={{ width: `${getProgressWidth()}%` }}
        />
        {steps.map((step, index) => {
          const status = getStepStatus(step.key);
          const Icon = step.icon;
          
          return (
            <Step
              key={step.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className={`step-icon ${status}`}>
                <Icon />
              </div>
              <div className="step-label">{step.label}</div>
            </Step>
          );
        })}
      </TrackingSteps>

      <AnimatePresence>
        {orderStatus === 'dispatched' && deliveryPerson && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <DeliveryInfo>
              <div className="info-row">
                <FaTruck className="icon" />
                <span className="label">Delivery Person:</span>
                <span className="value">{deliveryPerson.name}</span>
              </div>
              <div className="info-row">
                <FaTruck className="icon" />
                <span className="label">Contact:</span>
                <span className="value">{deliveryPerson.phone}</span>
              </div>
              <div className="info-row">
                <FaTruck className="icon" />
                <span className="label">Vehicle:</span>
                <span className="value">{deliveryPerson.vehicle} ({deliveryPerson.plateNumber})</span>
              </div>
              {estimatedDelivery && (
                <div className="info-row">
                  <FaClock className="icon" />
                  <span className="label">Est. Delivery:</span>
                  <span className="value">
                    {estimatedDelivery.toLocaleTimeString()}
                  </span>
                </div>
              )}
            </DeliveryInfo>
          </motion.div>
        )}
      </AnimatePresence>

      <MapPlaceholder>
        <FaMapMarkerAlt className="map-icon" />
        <h3>Live Tracking Map</h3>
        <p>Interactive map will be available here</p>
        <p style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '10px' }}>
          Integration with Google Maps API for real-time vehicle tracking
        </p>
      </MapPlaceholder>
    </TrackingContainer>
  );
};

export default RealTimeOrderTracking;
