import React, { useState, useEffect } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import Papa from 'papaparse';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [formData, setFormData] = useState({
    id: '',
    date: '',
    paymentMethod: '',
    shippingMode: '',
    orderType: '',
    orderStatus: '',
    customerId: '',
    productId: '',
    quantity: ''
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const ordersSnapshot = await getDocs(collection(db, 'orders'));
      const ordersData = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData);
    };
    fetchOrders();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'orders'), {
        ...formData,
        date: new Date(formData.date),
        quantity: Number(formData.quantity)
      });
      alert('Order added successfully!');
      setFormData({
        id: '',
        date: '',
        paymentMethod: '',
        shippingMode: '',
        orderType: '',
        orderStatus: '',
        customerId: '',
        productId: '',
        quantity: ''
      });
      // Refresh orders
      const ordersSnapshot = await getDocs(collection(db, 'orders'));
      const ordersData = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData);
    } catch (error) {
      console.error('Error adding order: ', error);
      alert('Error adding order');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFile(file);
    }
  };

  const handleImport = () => {
    if (!file) return;
    
    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        // Transform headers to lowercase
        const normalizedData = results.data.map(item => {
          const newItem = {};
          Object.keys(item).forEach(key => {
            newItem[key.toLowerCase()] = item[key];
          });
          return newItem;
        });
        
        // Add to Firestore
        for (const item of normalizedData) {
          if (item.id && item.productid) {
            try {
              await addDoc(collection(db, 'orders'), {
                date: new Date(item.date),
                paymentMethod: item.paymentmethod || '',
                shippingMode: item.shippingmode || '',
                orderType: item.ordertype || '',
                orderStatus: item.orderstatus || '',
                customerId: item.customerid || '',
                productId: item.productid || '',
                quantity: Number(item.quantity) || 0
              });
            } catch (error) {
              console.error('Error adding order: ', error);
            }
          }
        }
        
        // Refresh orders
        const ordersSnapshot = await getDocs(collection(db, 'orders'));
        const ordersData = ordersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setOrders(ordersData);
        setFile(null);
      }
    });
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>Orders Management</h1>
        
        <div className="order-form-section">
          <h2>Add New Order</h2>
          <form onSubmit={handleSubmit} className="order-form">
            <div className="form-row">
              <div className="form-group">
                <label>Order ID</label>
                <input 
                  type="text" 
                  name="id" 
                  value={formData.id} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input 
                  type="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Payment Method</label>
                <select 
                  name="paymentMethod" 
                  value={formData.paymentMethod} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Select</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="PayPal">PayPal</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div className="form-group">
                <label>Shipping Mode</label>
                <select 
                  name="shippingMode" 
                  value={formData.shippingMode} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Select</option>
                  <option value="Standard">Standard</option>
                  <option value="Express">Express</option>
                  <option value="Overnight">Overnight</option>
                  <option value="Pickup">Pickup</option>
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Order Type</label>
                <select 
                  name="orderType" 
                  value={formData.orderType} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Select</option>
                  <option value="Online">Online</option>
                  <option value="In-Store">In-Store</option>
                  <option value="Phone">Phone</option>
                </select>
              </div>
              <div className="form-group">
                <label>Order Status</label>
                <select 
                  name="orderStatus" 
                  value={formData.orderStatus} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">Select</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Customer ID</label>
                <input 
                  type="text" 
                  name="customerId" 
                  value={formData.customerId} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Product ID</label>
                <input 
                  type="text" 
                  name="productId" 
                  value={formData.productId} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input 
                  type="number" 
                  name="quantity" 
                  value={formData.quantity} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
            
            <button type="submit" className="submit-button">Add Order</button>
          </form>
        </div>
        
        <div className="import-section">
          <h2>Import Orders from CSV</h2>
          <input type="file" accept=".csv" onChange={handleFileUpload} />
          <button onClick={handleImport} disabled={!file}>Import CSV</button>
        </div>
        
        <div className="orders-table-section">
          <h2>All Orders</h2>
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Payment Method</th>
                  <th>Shipping Mode</th>
                  <th>Order Type</th>
                  <th>Status</th>
                  <th>Customer ID</th>
                  <th>Product ID</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.date?.toDate().toLocaleDateString()}</td>
                    <td>{order.paymentMethod}</td>
                    <td>{order.shippingMode}</td>
                    <td>{order.orderType}</td>
                    <td className={`status-${order.orderStatus.toLowerCase()}`}>
                      {order.orderStatus}
                    </td>
                    <td>{order.customerId}</td>
                    <td>{order.productId}</td>
                    <td>{order.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;