import React, { useState, useEffect } from 'react';
import Sidebar from '../layout/Sidebar';
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { CSVLink } from 'react-csv';
import Papa from 'papaparse';

const ViewProducts = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      const productsSnapshot = await getDocs(collection(db, 'products'));
      const productsData = productsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
    };
    fetchProducts();
  }, []);

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteDoc(doc(db, 'products', productId));
      setProducts(products.filter(product => product.id !== productId));
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const { id, ...updatedData } = editingProduct;
    await updateDoc(doc(db, 'products', id), updatedData);
    setProducts(products.map(product => 
      product.id === id ? { ...product, ...updatedData } : product
    ));
    setEditingProduct(null);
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
        const batch = [];
        normalizedData.forEach(async (item) => {
          if (item.id && item.name) {
            try {
              await addDoc(collection(db, 'products'), {
                name: item.name,
                type: item.type || '',
                size: item.size || '',
                quantity: Number(item.quantity) || 0,
                brand: item.brand || '',
                unitPrice: Number(item.unitprice) || 0
              });
            } catch (error) {
              console.error('Error adding product: ', error);
            }
          }
        });
        
        // Refresh products
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const productsData = productsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
        setFile(null);
      }
    });
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="dashboard-content">
        <h1>View Products</h1>
        
        <div className="product-actions">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-bar"
          />
          <div className="import-export">
            <div className="import-section">
              <input type="file" accept=".csv" onChange={handleFileUpload} />
              <button onClick={handleImport} disabled={!file}>Import CSV</button>
            </div>
            <CSVLink 
              data={products} 
              filename={"products-export.csv"}
              className="export-button"
            >
              Export to CSV
            </CSVLink>
          </div>
        </div>
        
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>Quantity</th>
                <th>Brand</th>
                <th>Unit Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.type}</td>
                  <td>{product.size}</td>
                  <td className={product.quantity < 10 ? 'low-stock' : ''}>
                    {product.quantity}
                  </td>
                  <td>{product.brand}</td>
                  <td>${product.unitPrice}</td>
                  <td>
                    <button 
                      onClick={() => handleEdit(product)}
                      className="edit-button"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="delete-button"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {editingProduct && (
          <div className="edit-modal">
            <div className="edit-modal-content">
              <h2>Edit Product</h2>
              <form onSubmit={handleUpdate}>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      name: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <input
                    type="text"
                    value={editingProduct.type}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      type: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    value={editingProduct.quantity}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      quantity: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit Price</label>
                  <input
                    type="number"
                    value={editingProduct.unitPrice}
                    onChange={(e) => setEditingProduct({
                      ...editingProduct,
                      unitPrice: e.target.value
                    })}
                    step="0.01"
                    required
                  />
                </div>
                <div className="modal-buttons">
                  <button type="submit">Update</button>
                  <button 
                    type="button" 
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewProducts;