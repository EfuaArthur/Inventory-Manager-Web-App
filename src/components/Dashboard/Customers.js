import React, { useState, useEffect } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import Papa from 'papaparse';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    country: '',
    region: '',
    city: ''
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      const customersSnapshot = await getDocs(collection(db, 'customers'));
      const customersData = customersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCustomers(customersData);
    };
    fetchCustomers();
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
      await addDoc(collection(db, 'customers'), formData);
      alert('Customer added successfully!');
      setFormData({
        id: '',
        name: '',
        country: '',
        region: '',
        city: ''
      });
      // Refresh customers
      const customersSnapshot = await getDocs(collection(db, 'customers'));
      const customersData = customersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCustomers(customersData);
    } catch (error) {
      console.error('Error adding customer: ', error);
      alert('Error adding customer');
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
          if (item.id && item.name) {
            try {
              await addDoc(collection(db, 'customers'), {
                name: item.name,
                country: item.country || '',
                region: item.region || '',
                city: item.city || ''
              });
            } catch (error) {
              console.error('Error adding customer: ', error);
            }
          }
        }
        
        // Refresh customers
        const customersSnapshot = await getDocs(collection(db, 'customers'));
        const customersData = customersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setCustomers(customersData);
        setFile(null);
      }
    });
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>Customers Management</h1>
        
        <div className="customer-form-section">
          <h2>Add New Customer</h2>
          <form onSubmit={handleSubmit} className="customer-form">
            <div className="form-row">
              <div className="form-group">
                <label>Customer ID</label>
                <input 
                  type="text" 
                  name="id" 
                  value={formData.id} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Country</label>
                <input 
                  type="text" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Region</label>
                <input 
                  type="text" 
                  name="region" 
                  value={formData.region} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input 
                  type="text" 
                  name="city" 
                  value={formData.city} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
            
            <button type="submit" className="submit-button">Add Customer</button>
          </form>
        </div>
        
        <div className="import-section">
          <h2>Import Customers from CSV</h2>
          <input type="file" accept=".csv" onChange={handleFileUpload} />
          <button onClick={handleImport} disabled={!file}>Import CSV</button>
        </div>
        
        <div className="customers-table-section">
          <h2>All Customers</h2>
          <div className="customers-table-container">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Name</th>
                  <th>Country</th>
                  <th>Region</th>
                  <th>City</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(customer => (
                  <tr key={customer.id}>
                    <td>{customer.id}</td>
                    <td>{customer.name}</td>
                    <td>{customer.country}</td>
                    <td>{customer.region}</td>
                    <td>{customer.city}</td>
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

export default Customers;