import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">Aba Inventory</div>
      <nav className="sidebar-nav">
        <Link to="/dashboard" className="sidebar-link">
          <i className="fas fa-tachometer-alt"></i> Dashboard
        </Link>
        <Link to="/add-product" className="sidebar-link">
          <i className="fas fa-plus-circle"></i> Add Product
        </Link>
        <Link to="/view-products" className="sidebar-link">
          <i className="fas fa-boxes"></i> View Products
        </Link>
        <Link to="/customers" className="sidebar-link">
          <i className="fas fa-users"></i> Customers
        </Link>
        <Link to="/orders" className="sidebar-link">
          <i className="fas fa-shopping-cart"></i> Orders
        </Link>
        <Link to="/report" className="sidebar-link">
          <i className="fas fa-chart-bar"></i> Report
        </Link>
      </nav>
    </div>
  );
};

export default Sidebar;