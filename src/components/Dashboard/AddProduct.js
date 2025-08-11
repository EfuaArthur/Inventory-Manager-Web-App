import React, { useState } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useNavigate } from 'react-router-dom';

const AddProduct = () => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    type: '',
    size: '',
    quantity: '',
    brand: '',
    unitPrice: ''
  });
  const navigate = useNavigate();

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
      await addDoc(collection(db, 'products'), {
        ...formData,
        quantity: Number(formData.quantity),
        unitPrice: Number(formData.unitPrice)
      });
      alert('Product added successfully!');
      navigate('/view-products');
    } catch (error) {
      console.error('Error adding product: ', error);
      alert('Error adding product');
    }
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>Add New Product</h1>
        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label>Product ID</label>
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
          <div className="form-group">
            <label>Type</label>
            <input 
              type="text" 
              name="type" 
              value={formData.type} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Size</label>
            <input 
              type="text" 
              name="size" 
              value={formData.size} 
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
          <div className="form-group">
            <label>Brand</label>
            <input 
              type="text" 
              name="brand" 
              value={formData.brand} 
              onChange={handleChange} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Unit Price ($)</label>
            <input 
              type="number" 
              name="unitPrice" 
              value={formData.unitPrice} 
              onChange={handleChange} 
              step="0.01" 
              required 
            />
          </div>
          <button type="submit" className="submit-button">Add Product</button>
        </form>
        <button 
          onClick={() => navigate('/view-products')} 
          className="view-products-button"
        >
          View Products
        </button>
      </div>
    </div>
  );
};

export default AddProduct;