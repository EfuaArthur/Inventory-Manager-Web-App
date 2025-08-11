import React, { useState, useEffect } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import './Dashboard.css';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalRevenue: 0,
    lowStock: 0,
    productTypes: 0
  });
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch products
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const productsData = productsSnapshot.docs.map(doc => doc.data());
      
        // Calculate stats
        const totalProducts = productsData.length;
        const totalRevenue = productsData.reduce((sum, product) => sum + (product.quantity * product.unitPrice || 0), 0); // Add || 0 to handle missing fields
        const lowStock = productsData.filter(product => product.quantity < 10).length;
        const productTypes = [...new Set(productsData.map(product => product.type))].length;
      
        setStats({
          totalProducts,
          totalRevenue,
          lowStock,
          productTypes
        });
      
        // Fetch recent activities
        const activitiesSnapshot = await getDocs(collection(db, 'activities'));
        const activitiesData = activitiesSnapshot.docs.map(doc => doc.data())
          .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)) // Handle missing timestamps
          .slice(0, 5);
        setActivities(activitiesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Optionally: setError(error.message); and display <div className="error">Error loading data: {error}</div> in return
      }
    };
  
    fetchData();
  }, []);

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>Dashboard Overview</h1>
        
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Products</h3>
            <p>{stats.totalProducts}</p>
          </div>
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <p>${stats.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h3>Low Stock Items</h3>
            <p>{stats.lowStock}</p>
          </div>
          <div className="stat-card">
            <h3>Product Types</h3>
            <p>{stats.productTypes}</p>
          </div>
        </div>
        
        <div className="recent-activities">
          <h2>Recent Activities</h2>
          <ul>
            {activities.map((activity, index) => (
              <li key={index}>
                <span className="activity-time">{new Date(activity.timestamp).toLocaleString()}</span>
                <span className="activity-desc">{activity.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;