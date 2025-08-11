import React from 'react';
import Navbar from './Navbar.js';
import Footer from './Footer.js';
import '../styles/App.css';

const Landing = () => {
  return (
    <div className="landing-page">
      <Navbar />
      <div className="hero-section" style={{ 
        backgroundImage: `url('high-angle-forklift-blue-background-transformed.jpeg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        textAlign: 'center'
      }}>
        <h1 className="hero-title">Aba Inventory Manager</h1>
        <p className="hero-subtitle">Welcome to the best Inventory manager on the market</p>
      </div>
      
      <section className="explore-section">
        <h2>Explore Aba Inventory Manager</h2>
        <div className="features">
          <div className="feature">
            <h3>Inventory Tracking</h3>
            <p>Keep track of all your products in real-time with our intuitive interface.</p>
          </div>
          <div className="feature">
            <h3>Order Management</h3>
            <p>Efficiently manage customer orders and streamline your fulfillment process.</p>
          </div>
          <div className="feature">
            <h3>Analytics & Reporting</h3>
            <p>Gain insights into your business with comprehensive reports and visualizations.</p>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Landing;