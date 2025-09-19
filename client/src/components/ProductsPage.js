import React, { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { FixedSizeList as List } from 'react-window';
import { Search, Filter, Plus, Edit, Trash2, Package, TrendingUp, AlertTriangle } from 'lucide-react';
import { productApi } from '../services/api';

const ProductsPage = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 50,
    sortBy: 'createdAt',
    sortOrder: 'DESC'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch products with current filters
  const { data: productsResponse, isLoading, error, refetch } = useQuery(
    ['products', filters],
    () => productApi.getProducts(filters),
    { keepPreviousData: true }
  );

  // Fetch product stats
  const { data: productStats } = useQuery(
    'productStats',
    () => productApi.getProductStats().then(res => res.data)
  );

  const pagination = productsResponse?.data?.pagination;

  // Filter products based on search term
  const filteredProducts = useMemo(() => {
    const products = productsResponse?.data?.products || [];
    if (!searchTerm) return products;
    return products.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [productsResponse?.data?.products, searchTerm]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  // Row component for virtualized list
  const ProductRow = ({ index, style }) => {
    const product = filteredProducts[index];
    if (!product) return null;

    return (
      <div style={style} className="table-row">
        <div className="table-cell">
          <div className="d-flex align-items-center gap-2">
            <div className={`status-indicator ${product.isActive ? 'active' : 'inactive'}`} />
            <div>
              <div className="font-weight-bold">{product.name}</div>
              <div className="text-muted small">{product.category}</div>
            </div>
          </div>
        </div>
        <div className="table-cell">
          <div className="font-weight-bold text-success">${product.price}</div>
          <div className="text-muted small">
            Stock: {product.stock} units
          </div>
        </div>
        <div className="table-cell">
          <div className={`badge ${product.isActive ? 'badge-success' : 'badge-secondary'}`}>
            {product.isActive ? 'Active' : 'Inactive'}
          </div>
          {product.stock === 0 && (
            <div className="badge badge-warning mt-1">
              <AlertTriangle size={12} />
              Out of Stock
            </div>
          )}
        </div>
        <div className="table-cell">
          <div className="text-muted small">
            {product.tags?.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
        <div className="table-cell">
          <div className="d-flex gap-1">
            <button className="btn btn-sm btn-outline-primary">
              <Edit size={14} />
            </button>
            <button className="btn btn-sm btn-outline-danger">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (error) {
    return (
      <div className="error">
        Failed to load products. Please try again.
        <button className="btn btn-secondary mt-2" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Products Management
          <span className="optimization-badge success">
            <Package size={14} />
            Virtualized
          </span>
        </h1>
        <p className="page-subtitle">
          Efficient product management with lazy loading and real-time inventory
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{productStats?.totalProducts || 0}</div>
          <div className="stat-label">
            <Package size={16} />
            Total Products
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productStats?.activeProducts || 0}</div>
          <div className="stat-label">
            <TrendingUp size={16} />
            Active Products
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productStats?.outOfStock || 0}</div>
          <div className="stat-label">
            <AlertTriangle size={16} />
            Out of Stock
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productStats?.categoryStats?.length || 0}</div>
          <div className="stat-label">
            Categories
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex gap-2 flex-1">
            <div className="form-group mb-0 flex-1">
              <div className="d-flex gap-2">
                <div className="form-input-container flex-1">
                  <Search size={18} className="search-icon" />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter size={16} />
                  Filters
                </button>
                <button className="btn btn-success">
                  <Plus size={16} />
                  Add Product
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-4">
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by category"
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value || undefined)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Min Price</label>
              <input
                type="number"
                className="form-input"
                placeholder="Min price"
                value={filters.minPrice || ''}
                onChange={(e) => handleFilterChange('minPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Max Price</label>
              <input
                type="number"
                className="form-input"
                placeholder="Max price"
                value={filters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Stock Status</label>
              <select
                className="form-input"
                value={filters.inStock?.toString() || ''}
                onChange={(e) => handleFilterChange('inStock', e.target.value === '' ? undefined : e.target.value === 'true')}
              >
                <option value="">All</option>
                <option value="true">In Stock</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Products List</h3>
          <div className="text-muted">
            Showing {filteredProducts.length} of {pagination?.totalItems || 0} products
          </div>
        </div>

        {isLoading ? (
          <div className="loading">
            <Package className="animate-spin" size={24} />
            Loading products...
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="table-header">
              <div className="table-cell">Product</div>
              <div className="table-cell">Price & Stock</div>
              <div className="table-cell">Status</div>
              <div className="table-cell">Tags</div>
              <div className="table-cell">Actions</div>
            </div>

            {/* Virtualized List */}
            <div className="virtualized-container">
              <List
                height={400}
                itemCount={filteredProducts.length}
                itemSize={80}
                width="100%"
              >
                {ProductRow}
              </List>
            </div>
          </>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={pagination.currentPage === page ? 'active' : ''}
                >
                  {page}
                </button>
              );
            })}
            
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
