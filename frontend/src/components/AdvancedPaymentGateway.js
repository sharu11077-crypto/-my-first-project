import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { FaCreditCard, FaLock, FaCheckCircle } from 'react-icons/fa';
import styled from 'styled-components';

const stripePromise = loadStripe('pk_test_your_stripe_publishable_key_here');

const PaymentContainer = styled.div`
  max-width: 500px;
  margin: 0 auto;
  padding: 30px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.1);
`;

const PaymentHeader = styled.div`
  text-align: center;
  margin-bottom: 30px;
  
  h2 {
    color: #2c3e50;
    font-size: 2rem;
    margin-bottom: 10px;
  }
  
  .secure-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #e8f5e8;
    color: #27ae60;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
  }
`;

const OrderSummary = styled.div`
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;
  
  .summary-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
    
    &:last-child {
      border-top: 2px solid #dee2e6;
      padding-top: 12px;
      font-weight: 700;
      font-size: 1.1rem;
      color: #2c3e50;
    }
    
    .label {
      color: #7f8c8d;
    }
    
    .value {
      color: #2c3e50;
      font-weight: 600;
    }
  }
`;

const CardElementContainer = styled.div`
  margin-bottom: 25px;
  
  .card-element-wrapper {
    padding: 15px;
    border: 2px solid #e1e8ed;
    border-radius: 12px;
    background: white;
    transition: all 0.3s ease;
    
    &:focus-within {
      border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
    }
  }
  
  .card-hint {
    margin-top: 8px;
    font-size: 0.85rem;
    color: #7f8c8d;
    display: flex;
    align-items: center;
    gap: 5px;
  }
`;

const PaymentButton = styled(motion.button)`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s ease;
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
  }
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PaymentMethods = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  
  .method {
    flex: 1;
    padding: 10px;
    border: 2px solid #e1e8ed;
    border-radius: 8px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:hover {
      border-color: #3498db;
      background: #f8f9fa;
    }
    
    &.active {
      border-color: #3498db;
      background: #e3f2fd;
    }
    
    .icon {
      font-size: 1.5rem;
      margin-bottom: 5px;
    }
    
    .name {
      font-size: 0.85rem;
      font-weight: 600;
      color: #2c3e50;
    }
  }
`;

const CheckoutForm = ({ orderData, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    if (!stripe || !elements) {
      return;
    }

    // Create payment intent on your server
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: orderData.totalAmount * 100, // Convert to cents
        currency: 'inr',
        orderId: orderData.orderId,
      }),
    });

    const { clientSecret, error: backendError } = await response.json();

    if (backendError) {
      setError(backendError.message);
      setProcessing(false);
      return;
    }

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
        billing_details: {
          name: orderData.customerName,
          email: orderData.customerEmail,
        },
      },
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
    } else {
      setSucceeded(true);
      setProcessing(false);
      onPaymentSuccess(paymentIntent);
    }
  };

  if (succeeded) {
    return (
      <PaymentContainer>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <FaCheckCircle style={{ fontSize: '4rem', color: '#27ae60', marginBottom: '20px' }} />
          <h2 style={{ color: '#27ae60', marginBottom: '10px' }}>Payment Successful!</h2>
          <p style={{ color: '#7f8c8d' }}>Your order has been confirmed and will be delivered soon.</p>
          <p style={{ fontSize: '0.9rem', color: '#95a5a6', marginTop: '10px' }}>
            Transaction ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
          </p>
        </div>
      </PaymentContainer>
    );
  }

  return (
    <PaymentContainer>
      <PaymentHeader>
        <h2>Secure Payment</h2>
        <div className="secure-badge">
          <FaLock />
          256-bit SSL Encryption
        </div>
      </PaymentHeader>

      <OrderSummary>
        <div className="summary-row">
          <span className="label">Fuel Type:</span>
          <span className="value">{orderData.fuelType}</span>
        </div>
        <div className="summary-row">
          <span className="label">Quantity:</span>
          <span className="value">{orderData.quantity}L</span>
        </div>
        <div className="summary-row">
          <span className="label">Price per Liter:</span>
          <span className="value">₹{orderData.pricePerLiter}</span>
        </div>
        <div className="summary-row">
          <span className="label">Delivery Fee:</span>
          <span className="value">₹50</span>
        </div>
        <div className="summary-row">
          <span className="label">Total Amount:</span>
          <span className="value">₹{orderData.totalAmount + 50}</span>
        </div>
      </OrderSummary>

      <PaymentMethods>
        <div 
          className={`method ${paymentMethod === 'card' ? 'active' : ''}`}
          onClick={() => setPaymentMethod('card')}
        >
          <FaCreditCard className="icon" />
          <div className="name">Card</div>
        </div>
        {/* Add more payment methods here */}
      </PaymentMethods>

      <form onSubmit={handleSubmit}>
        <CardElementContainer>
          <div className="card-element-wrapper">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                  invalid: {
                    color: '#9e2146',
                  },
                },
                hidePostalCode: true,
              }}
            />
          </div>
          <div className="card-hint">
            <FaLock />
            Your card information is secure and encrypted
          </div>
        </CardElementContainer>

        {error && (
          <ErrorMessage>
            {error}
          </ErrorMessage>
        )}

        <PaymentButton
          type="submit"
          disabled={!stripe || processing}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {processing ? (
            <>
              <div className="spinner" style={{ width: '20px', height: '20px', border: '3px solid #ffffff', borderTop: '3px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              Processing...
            </>
          ) : (
            <>
              <FaCreditCard />
              Pay ₹{orderData.totalAmount + 50}
            </>
          )}
        </PaymentButton>
      </form>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </PaymentContainer>
  );
};

const AdvancedPaymentGateway = ({ orderData, onPaymentSuccess }) => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm orderData={orderData} onPaymentSuccess={onPaymentSuccess} />
    </Elements>
  );
};

export default AdvancedPaymentGateway;
