import React, { useState } from 'react';
import data from './data.json';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { LayoutDashboard, Database, TrendingUp, Wallet, ChevronLeft, ChevronRight, Search } from 'lucide-react';

const App = () => {
  // State untuk pagination, filter, sorting, dan search
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');
  const itemsPerPage = 10;

  const categories = ['All', ...Array.from(new Set(data.map(item => item.kategori)))];
  
  const filteredByCategory = categoryFilter === 'All'
    ? data
    : data.filter(item => item.kategori === categoryFilter);

  const totalData = filteredByCategory.length;
  const totalRevenue = filteredByCategory.reduce((acc, curr) => acc + curr.harga, 0);
  const avgPrice = totalData === 0 ? 0 : totalRevenue / totalData;
  const totalSelesai = filteredByCategory.filter(item => item.status === 'Selesai').length;

  const categoryData = categories.slice(1).map(name => ({
    name,
    total: data.filter(i => i.kategori === name).length
  }));

  // 3. Warna untuk Pie Chart
  const COLORS = ['#ec4899', '#f97316', '#db2777'];

  // 4. Analisis Data untuk Insights
  const maxPrice = totalData > 0 ? Math.max(...filteredByCategory.map(i => i.harga)) : 0;
  const minPrice = totalData > 0 ? Math.min(...filteredByCategory.map(i => i.harga)) : 0;
  const statusCounts = {
    selesai: filteredByCategory.filter(i => i.status === 'Selesai').length,
    pending: filteredByCategory.filter(i => i.status === 'Pending').length,
    dibatalkan: filteredByCategory.filter(i => i.status === 'Dibatalkan').length,
  };
  const statusData = [
    { name: 'Selesai', total: statusCounts.selesai },
    { name: 'Pending', total: statusCounts.pending },
    { name: 'Dibatalkan', total: statusCounts.dibatalkan },
  ];
  const highestCategory = categoryData.reduce((max, curr) => curr.total > max.total ? curr : max, { name: '', total: 0 });
  const completionRate = totalData === 0 ? 0 : ((statusCounts.selesai / totalData) * 100).toFixed(1);

  const filteredData = filteredByCategory.filter(item => {
    const searchMatch = item.produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.kategori.toLowerCase().includes(searchTerm.toLowerCase());
    const statusMatch = statusFilter === 'All' ? true : item.status === statusFilter;
    return searchMatch && statusMatch;
  });
  
  // Sorting logic
  const sortedData = [...filteredData].sort((a, b) => {
    if (sortConfig.key === null) return 0;
    
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    
    if (sortConfig.key === 'harga') {
      return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
  
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = sortedData.slice(startIndex, endIndex);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Segoe UI', 'Roboto', sans-serif", backgroundColor: '#f8fafc' }}>
      {/* HEADER */}
      <div style={{ 
        background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)', 
        padding: '40px 20px', 
        color: 'white',
        boxShadow: '0 20px 40px rgba(236, 72, 153, 0.3)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
            <LayoutDashboard size={40} />
            <h1 style={{ margin: 0, fontSize: '2.5em', fontWeight: 'bold' }}>Beauty & Fashion Dashboard</h1>
          </div>
          <p style={{ margin: 0, fontSize: '1.1em', opacity: 0.9 }}>Sales Analytics & Product Performance</p>
        </div>
      </div>

      <div style={{ padding: '30px 24px', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <aside style={{ width: '280px', flexShrink: 0, backgroundColor: '#ffffff', borderRadius: '28px', padding: '24px', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.08)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ margin: 0, fontSize: '1.4em', color: '#1e293b' }}>Categories</h2>
            <p style={{ marginTop: '10px', color: '#64748b', fontSize: '0.95em' }}>Pilih kategori untuk melihat data spesifik.</p>
            <div style={{ marginTop: '24px', display: 'grid', gap: '12px' }}>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => {
                    setCategoryFilter(category);
                    setCurrentPage(1);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    border: '1px solid',
                    borderColor: categoryFilter === category ? '#ec4899' : '#e2e8f0',
                    backgroundColor: categoryFilter === category ? '#fdf2f8' : '#ffffff',
                    color: categoryFilter === category ? '#be185d' : '#1e293b',
                    cursor: 'pointer',
                    fontWeight: categoryFilter === category ? '700' : '500'
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '34px', padding: '18px', backgroundColor: '#f8fafc', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: 0, fontSize: '1em', color: '#1e293b' }}>Active Filters</h3>
              <p style={{ margin: '10px 0 0 0', color: '#475569', fontSize: '0.95em' }}>Status: <strong>{statusFilter}</strong></p>
              <p style={{ margin: '8px 0 0 0', color: '#475569', fontSize: '0.95em' }}>Search: <strong>{searchTerm || 'Semua'}</strong></p>
              <p style={{ margin: '8px 0 0 0', color: '#475569', fontSize: '0.95em' }}>Data saat ini: <strong>{totalData}</strong></p>
            </div>
            <div style={{ marginTop: '24px', padding: '22px', backgroundColor: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)' }}>
              <h3 style={{ margin: 0, fontSize: '1.1em', color: '#1e293b' }}>Data Insight</h3>
              <p style={{ margin: '16px 0 10px 0', color: '#475569', fontSize: '0.95em' }}>Ringkasan utama untuk kategori saat ini.</p>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1e293b', fontWeight: '600' }}>
                  <span>Total Produk</span>
                  <span>{totalData}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1e293b', fontWeight: '600' }}>
                  <span>Total Pendapatan</span>
                  <span>Rp {totalRevenue.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1e293b', fontWeight: '600' }}>
                  <span>Rata-rata Harga</span>
                  <span>Rp {avgPrice.toFixed(0)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1e293b', fontWeight: '600' }}>
                  <span>Kategori Terbesar</span>
                  <span>{highestCategory.name || '-'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1e293b', fontWeight: '600' }}>
                  <span>Tingkat Selesai</span>
                  <span>{completionRate}%</span>
                </div>
              </div>
              <div style={{ marginTop: '22px', padding: '18px', backgroundColor: '#f8fafc', borderRadius: '18px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '1em', color: '#1e293b' }}>Insight Ringkas</h4>
                <p style={{ margin: '0 0 10px 0', color: '#475569', fontSize: '0.95em' }}>Insight utama: Kategori Makeup mendominasi volume transaksi, dengan sebagian besar pesanan berhasil.</p>
                <p style={{ margin: '0 0 10px 0', color: '#475569', fontSize: '0.95em' }}>Tren yang ditemukan: volume produk stabil di awal April dan transaksi sukses mencapai lebih dari {completionRate}%.</p>
                <p style={{ margin: '0', color: '#475569', fontSize: '0.95em' }}>Rekomendasi: fokuskan promosi pada kategori Makeup serta pantau proses pemesanan untuk mempertahankan tingkat penyelesaian tinggi.</p>
              </div>
            </div>
          </aside>
          <main style={{ flex: 1 }}>

      {/* SECTION KPI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        
        {/* KPI Card 1 */}
        <div style={{
          background: 'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
          padding: '30px',
          borderRadius: '15px',
          color: 'white',
          boxShadow: '0 10px 30px rgba(236, 72, 153, 0.3)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          cursor: 'pointer',
          ':hover': { transform: 'translateY(-5px)' }
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(236, 72, 153, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(236, 72, 153, 0.3)';
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.95em', opacity: 0.9 }}>Total Transaksi</p>
              <h2 style={{ margin: 0, fontSize: '2.5em', fontWeight: 'bold' }}>{totalData}</h2>
              <p style={{ margin: '10px 0 0 0', fontSize: '0.9em', opacity: 0.8 }}>Pesanan tercatat</p>
            </div>
            <Database size={45} style={{ opacity: 0.7 }} />
          </div>
        </div>

        {/* KPI Card 2 */}
        <div style={{
          background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
          padding: '30px',
          borderRadius: '15px',
          color: 'white',
          boxShadow: '0 10px 30px rgba(249, 115, 22, 0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(249, 115, 22, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(249, 115, 22, 0.3)';
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.95em', opacity: 0.9 }}>Rata-rata Harga</p>
              <h2 style={{ margin: 0, fontSize: '2.5em', fontWeight: 'bold' }}>Rp {(avgPrice/1000000).toFixed(1)}jt</h2>
              <p style={{ margin: '10px 0 0 0', fontSize: '0.9em', opacity: 0.8 }}>Per transaksi</p>
            </div>
            <Wallet size={45} style={{ opacity: 0.7 }} />
          </div>
        </div>

        {/* KPI Card 3 */}
        <div style={{
          background: 'linear-gradient(135deg, #db2777 0%, #f97316 100%)',
          padding: '30px',
          borderRadius: '15px',
          color: 'white',
          boxShadow: '0 10px 30px rgba(219, 39, 119, 0.3)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(219, 39, 119, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(219, 39, 119, 0.3)';
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.95em', opacity: 0.9 }}>Status Selesai</p>
              <h2 style={{ margin: 0, fontSize: '2.5em', fontWeight: 'bold' }}>{totalSelesai}</h2>
              <p style={{ margin: '10px 0 0 0', fontSize: '0.9em', opacity: 0.8 }}>({((totalSelesai/totalData)*100).toFixed(1)}%) berhasil</p>
            </div>
            <TrendingUp size={45} style={{ opacity: 0.7 }} />
          </div>
        </div>
      </div>

      {/* SECTION CHARTS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '25px', marginBottom: '40px' }}>
        
        {/* 1. Line Chart */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(236, 72, 153, 0.15)';
          e.currentTarget.style.borderColor = '#ec4899';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
          e.currentTarget.style.borderColor = '#e2e8f0';
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.2em' }}>Line Chart - Tren Harga Produk</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={filteredByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="tanggal" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Line type="monotone" dataKey="harga" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', r: 5 }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 2. Bar Chart */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(249, 115, 22, 0.15)';
          e.currentTarget.style.borderColor = '#f97316';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
          e.currentTarget.style.borderColor = '#e2e8f0';
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.2em' }}>Bar Chart - Distribusi Kategori</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="total" fill="#f97316" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 3. Pie Chart */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(219, 39, 119, 0.15)';
          e.currentTarget.style.borderColor = '#db2777';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
          e.currentTarget.style.borderColor = '#e2e8f0';
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.2em' }}>Pie Chart - Status Pesanan</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} dataKey="total" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={{ fill: '#1e293b' }}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 4. Table */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          overflow: 'auto'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '1.2em' }}>Detail Data</h3>
          
          {/* Filter Controls */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {/* Search Box */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Search size={18} color="#64748b" />
                <input
                  type="text"
                  placeholder="Cari produk atau kategori..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#1e293b',
                    fontSize: '0.9em',
                    minWidth: '200px',
                    outline: 'none'
                  }}
                />
              </div>
              
              {/* Status Filter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: '#1e293b', fontWeight: 'bold' }}>Filter Status:</span>
                <select 
                  value={statusFilter}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    color: '#1e293b',
                    fontSize: '0.9em',
                    cursor: 'pointer',
                    minWidth: '120px'
                  }}
                >
                  <option value="All">Semua Status</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Pending">Pending</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
              </div>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.9em' }}>
              Total: {sortedData.length} data
            </div>
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #ec4899' }}>
                <th 
                  style={{ padding: '15px', color: '#ec4899', textAlign: 'left', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => handleSort('produk')}
                >
                  Produk {sortConfig.key === 'produk' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  style={{ padding: '15px', color: '#ec4899', textAlign: 'left', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => handleSort('kategori')}
                >
                  Kategori {sortConfig.key === 'kategori' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  style={{ padding: '15px', color: '#ec4899', textAlign: 'left', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => handleSort('harga')}
                >
                  Harga {sortConfig.key === 'harga' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  style={{ padding: '15px', color: '#ec4899', textAlign: 'left', fontWeight: 'bold', cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => handleSort('status')}
                >
                  Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                </th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, idx) => (
                <tr key={item.id} style={{ 
                  backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                  borderBottom: '1px solid #e2e8f0',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#ffffff' : '#f8fafc'}>
                  <td style={{ padding: '12px 15px', color: '#1e293b' }}>{item.produk}</td>
                  <td style={{ padding: '12px 15px', color: '#64748b' }}>{item.kategori}</td>
                  <td style={{ padding: '12px 15px', color: '#ec4899', fontWeight: 'bold' }}>Rp {item.harga.toLocaleString()}</td>
                  <td style={{ padding: '12px 15px', color: item.status === 'Selesai' ? '#10b981' : item.status === 'Pending' ? '#f59e0b' : '#ef4444' }}>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginTop: '20px',
            padding: '15px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ color: '#64748b', fontSize: '0.9em' }}>
              Menampilkan {startIndex + 1}-{Math.min(endIndex, sortedData.length)} dari {sortedData.length} data
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button 
                onClick={prevPage}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  backgroundColor: currentPage === 1 ? '#f1f5f9' : '#ffffff',
                  color: currentPage === 1 ? '#94a3b8' : '#1e293b',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.9em',
                  transition: 'all 0.2s ease'
                }}
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              
              <span style={{ 
                padding: '8px 12px', 
                backgroundColor: '#ec4899', 
                color: 'white', 
                borderRadius: '6px',
                fontWeight: 'bold',
                minWidth: '40px',
                textAlign: 'center'
              }}>
                {currentPage}
              </span>
              
              <button 
                onClick={nextPage}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  backgroundColor: currentPage === totalPages ? '#f1f5f9' : '#ffffff',
                  color: currentPage === totalPages ? '#94a3b8' : '#1e293b',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.9em',
                  transition: 'all 0.2s ease'
                }}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

        </main>
      </div>
      </div>
    </div>
  );
};

// CSS in JS - Styling untuk Dashboard Profesional
const cardKpiStyle = {
  flex: 1, 
  padding: '20px', 
  backgroundColor: '#fff', 
  borderRadius: '8px', 
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
  display: 'flex', 
  alignItems: 'center', 
  gap: '10px'
};

const chartBoxStyle = {
  backgroundColor: '#fff', 
  padding: '20px', 
  borderRadius: '8px', 
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
};

const insightBoxStyle = {
  backgroundColor: '#f9f9f9', 
  padding: '20px', 
  borderRadius: '8px', 
  border: '2px solid #e0e0e0', 
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
};

export default App;