import React, { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { FixedSizeList as List } from 'react-window';
import { Search, Filter, Plus, Edit, Trash2, Users, UserCheck, UserX } from 'lucide-react';
import { userApi } from '../services/api';

const UsersPage = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 50,
    sortBy: 'createdAt',
    sortOrder: 'DESC'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch users with current filters
  const { data: usersResponse, isLoading, error, refetch } = useQuery(
    ['users', filters],
    () => userApi.getUsers(filters),
    { keepPreviousData: true }
  );

  // Fetch user stats
  const { data: userStats } = useQuery(
    'userStats',
    () => userApi.getUserStats().then(res => res.data)
  );

  const pagination = usersResponse?.data?.pagination;

  // Filter users based on search term
  const filteredUsers = useMemo(() => {
    const users = usersResponse?.data?.users || [];
    if (!searchTerm) return users;
    return users.filter(user => 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.city.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [usersResponse?.data?.users, searchTerm]);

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
  const UserRow = ({ index, style }) => {
    const user = filteredUsers[index];
    if (!user) return null;

    return (
      <div style={style} className="table-row">
        <div className="table-cell">
          <div className="d-flex align-items-center gap-2">
            <div className={`status-indicator ${user.isActive ? 'active' : 'inactive'}`} />
            <div>
              <div className="font-weight-bold">{user.firstName} {user.lastName}</div>
              <div className="text-muted small">{user.email}</div>
            </div>
          </div>
        </div>
        <div className="table-cell">
          <div>{user.age} years</div>
          <div className="text-muted small">{user.city}, {user.country}</div>
        </div>
        <div className="table-cell">
          <div className={`badge ${user.isActive ? 'badge-success' : 'badge-secondary'}`}>
            {user.isActive ? 'Active' : 'Inactive'}
          </div>
        </div>
        <div className="table-cell">
          <div className="text-muted small">
            {new Date(user.lastLoginAt).toLocaleDateString()}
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
        Failed to load users. Please try again.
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
          Users Management
          <span className="optimization-badge success">
            <Users size={14} />
            Virtualized
          </span>
        </h1>
        <p className="page-subtitle">
          Efficient user management with lazy loading and virtualization
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{userStats?.totalUsers || 0}</div>
          <div className="stat-label">
            <Users size={16} />
            Total Users
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{userStats?.activeUsers || 0}</div>
          <div className="stat-label">
            <UserCheck size={16} />
            Active Users
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{userStats?.inactiveUsers || 0}</div>
          <div className="stat-label">
            <UserX size={16} />
            Inactive Users
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{userStats?.countryStats?.length || 0}</div>
          <div className="stat-label">
            Countries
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
                    placeholder="Search users..."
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
                  Add User
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-4">
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by city"
                value={filters.city || ''}
                onChange={(e) => handleFilterChange('city', e.target.value || undefined)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by country"
                value={filters.country || ''}
                onChange={(e) => handleFilterChange('country', e.target.value || undefined)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={filters.isActive?.toString() || ''}
                onChange={(e) => handleFilterChange('isActive', e.target.value === '' ? undefined : e.target.value === 'true')}
              >
                <option value="">All</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Sort By</label>
              <select
                className="form-input"
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              >
                <option value="createdAt">Created Date</option>
                <option value="firstName">First Name</option>
                <option value="lastName">Last Name</option>
                <option value="age">Age</option>
                <option value="city">City</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Users List</h3>
          <div className="text-muted">
            Showing {filteredUsers.length} of {pagination?.totalItems || 0} users
          </div>
        </div>

        {isLoading ? (
          <div className="loading">
            <Users className="animate-spin" size={24} />
            Loading users...
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="table-header">
              <div className="table-cell">User</div>
              <div className="table-cell">Details</div>
              <div className="table-cell">Status</div>
              <div className="table-cell">Last Login</div>
              <div className="table-cell">Actions</div>
            </div>

            {/* Virtualized List */}
            <div className="virtualized-container">
              <List
                height={400}
                itemCount={filteredUsers.length}
                itemSize={80}
                width="100%"
              >
                {UserRow}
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

export default UsersPage;
