import React, { useState, useEffect } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Report = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      // Fetch orders
      const ordersSnapshot = await getDocs(collection(db, 'orders'));
      const ordersData = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData);
      
      // Fetch products
      const productsSnapshot = await getDocs(collection(db, 'products'));
      const productsData = productsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
      
      // Fetch customers
      const customersSnapshot = await getDocs(collection(db, 'customers'));
      const customersData = customersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCustomers(customersData);
    };
    
    fetchData();
  }, []);

  // Process data for charts
  const getTopProducts = () => {
    const productCounts = {};
    
    orders.forEach(order => {
      if (productCounts[order.productId]) {
        productCounts[order.productId] += order.quantity;
      } else {
        productCounts[order.productId] = order.quantity;
      }
    });
    
    const sortedProducts = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    return {
      labels: sortedProducts.map(([productId]) => {
        const product = products.find(p => p.id === productId);
        return product ? product.name : productId;
      }),
      data: sortedProducts.map(([_, count]) => count)
    };
  };

  const getShippingModeDistribution = () => {
    const shippingModes = {};
    
    orders.forEach(order => {
      if (shippingModes[order.shippingMode]) {
        shippingModes[order.shippingMode]++;
      } else {
        shippingModes[order.shippingMode] = 1;
      }
    });
    
    return {
      labels: Object.keys(shippingModes),
      data: Object.values(shippingModes)
    };
  };

  const getBottomProducts = () => {
    const productCounts = {};
    
    orders.forEach(order => {
      if (productCounts[order.productId]) {
        productCounts[order.productId] += order.quantity;
      } else {
        productCounts[order.productId] = order.quantity;
      }
    });
    
    const sortedProducts = Object.entries(productCounts)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 5);
    
    return {
      labels: sortedProducts.map(([productId]) => {
        const product = products.find(p => p.id === productId);
        return product ? product.name : productId;
      }),
      data: sortedProducts.map(([_, count]) => count)
    };
  };

  const getTopCities = () => {
    const cityCounts = {};
    
    orders.forEach(order => {
      const customer = customers.find(c => c.id === order.customerId);
      if (customer) {
        if (cityCounts[customer.city]) {
          cityCounts[customer.city]++;
        } else {
          cityCounts[customer.city] = 1;
        }
      }
    });
    
    const sortedCities = Object.entries(cityCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    return {
      labels: sortedCities.map(([city]) => city),
      data: sortedCities.map(([_, count]) => count)
    };
  };

  const getOrderTrends = () => {
    const dateCounts = {};
    
    orders.forEach(order => {
      if (order.date) {
        const dateStr = order.date.toDate().toISOString().split('T')[0];
        if (dateCounts[dateStr]) {
          dateCounts[dateStr]++;
        } else {
          dateCounts[dateStr] = 1;
        }
      }
    });
    
    const sortedDates = Object.entries(dateCounts)
      .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB));
    
    return {
      labels: sortedDates.map(([date]) => date),
      data: sortedDates.map(([_, count]) => count)
    };
  };

  const topProducts = getTopProducts();
  const shippingModes = getShippingModeDistribution();
  const bottomProducts = getBottomProducts();
  const topCities = getTopCities();
  const orderTrends = getOrderTrends();

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>Analytics Report</h1>
        
        <div className="report-grid">
          <div className="report-card">
            <h2>Top 10 Most Ordered Products</h2>
            <div className="chart-container">
              <Bar
                data={{
                  labels: topProducts.labels,
                  datasets: [
                    {
                      label: 'Quantity Ordered',
                      data: topProducts.data,
                      backgroundColor: 'rgba(54, 162, 235, 0.5)',
                      borderColor: 'rgba(54, 162, 235, 1)',
                      borderWidth: 1
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  }
                }}
              />
            </div>
          </div>
          
          <div className="report-card">
            <h2>Shipping Mode Distribution</h2>
            <div className="chart-container">
              <Pie
                data={{
                  labels: shippingModes.labels,
                  datasets: [
                    {
                      data: shippingModes.data,
                      backgroundColor: [
                        'rgba(255, 99, 132, 0.5)',
                        'rgba(54, 162, 235, 0.5)',
                        'rgba(255, 206, 86, 0.5)',
                        'rgba(75, 192, 192, 0.5)'
                      ],
                      borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)'
                      ],
                      borderWidth: 1
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  }
                }}
              />
            </div>
          </div>
          
          <div className="report-card">
            <h2>Bottom 5 Least Ordered Products</h2>
            <div className="chart-container">
              <Bar
                data={{
                  labels: bottomProducts.labels,
                  datasets: [
                    {
                      label: 'Quantity Ordered',
                      data: bottomProducts.data,
                      backgroundColor: 'rgba(255, 99, 132, 0.5)',
                      borderColor: 'rgba(255, 99, 132, 1)',
                      borderWidth: 1
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  }
                }}
              />
            </div>
          </div>
          
          <div className="report-card">
            <h2>Top Cities by Orders</h2>
            <div className="chart-container">
              <Bar
                data={{
                  labels: topCities.labels,
                  datasets: [
                    {
                      label: 'Number of Orders',
                      data: topCities.data,
                      backgroundColor: 'rgba(75, 192, 192, 0.5)',
                      borderColor: 'rgba(75, 192, 192, 1)',
                      borderWidth: 1
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  }
                }}
              />
            </div>
          </div>
          
          <div className="report-card full-width">
            <h2>Order Trends Over Time</h2>
            <div className="chart-container">
              <Line
                data={{
                  labels: orderTrends.labels,
                  datasets: [
                    {
                      label: 'Number of Orders',
                      data: orderTrends.data,
                      fill: false,
                      backgroundColor: 'rgba(153, 102, 255, 0.5)',
                      borderColor: 'rgba(153, 102, 255, 1)',
                      tension: 0.1
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top'
                    }
                  },
                  scales: {
                    x: {
                      ticks: {
                        maxRotation: 45,
                        minRotation: 45
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;