import { useState, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import './App.css';

function App() {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Column-wise search state
  const [selectedColumn, setSelectedColumn] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMsg('');
    setSelectedColumn('ALL');
    setSearchTerm('');
    setCurrentPage(1);

    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setColumns(results.meta.fields || Object.keys(results.data[0]));
          setRows(results.data);
        } else {
          setErrorMsg('File appears empty or could not be parsed as CSV.');
        }
      },
      error: (err) => {
        setErrorMsg(`Error reading file: ${err.message}`);
      },
    });
  };

  // Filter rows based on selected column and search input
  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return rows;

    const query = searchTerm.toLowerCase();

    return rows.filter((row) => {
      if (selectedColumn === 'ALL') {
        return columns.some((col) =>
          String(row[col] ?? '').toLowerCase().includes(query)
        );
      }
      return String(row[selectedColumn] ?? '').toLowerCase().includes(query);
    });
  }, [rows, columns, selectedColumn, searchTerm]);

  // Reset to page 1 when search, column, or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedColumn, itemsPerPage]);

  // Pagination calculations on filteredRows
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / itemsPerPage));
  const currentRows = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredRows.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredRows, currentPage, itemsPerPage]);

  return (
    <div className="dashboard-container">
      {/* LEFT: Upload Zone */}
      <aside className="left-panel">
        <h2>Upload CSV</h2>
        <input
          type="file"
          onChange={handleFileUpload}
          style={{ marginTop: '16px' }}
        />

        {errorMsg && (
          <p style={{ marginTop: '12px', color: 'red', fontSize: '13px' }}>
            {errorMsg}
          </p>
        )}

        {fileName && (
          <div style={{ marginTop: '20px', fontSize: '14px', lineHeight: '1.6' }}>
            <p><strong>File:</strong> {fileName}</p>
            <p><strong>Total Rows:</strong> {rows.length}</p>
            <p><strong>Total Columns:</strong> {columns.length}</p>
            {searchTerm && (
              <p><strong>Filtered Rows:</strong> {filteredRows.length}</p>
            )}
          </div>
        )}
      </aside>

      {/* RIGHT: Split Top & Bottom */}
      <main className="right-panel">
        {/* RIGHT TOP: Column Stats (Next Step) */}
        <section className="right-top">
          <h3>Column-Wise Stats & Variants</h3>
          <p style={{ marginTop: '8px', color: '#64748b' }}>
            {columns.length > 0
              ? `Loaded ${columns.length} columns: ${columns.join(', ')}`
              : 'Upload a CSV file to see stats.'}
          </p>
        </section>

        {/* RIGHT BOTTOM: Full Data & Column-Wise Search */}
        <section className="right-bottom">
          <div className="bottom-header">
            <h3>
              Full Data Details {rows.length > 0 && `(${filteredRows.length} / ${rows.length})`}
            </h3>

            {rows.length > 0 && (
              <div className="search-controls">
                <select
                  className="column-select"
                  value={selectedColumn}
                  onChange={(e) => setSelectedColumn(e.target.value)}
                >
                  <option value="ALL">All Columns</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  className="search-input"
                  placeholder={`Search in ${selectedColumn === 'ALL' ? 'all columns' : selectedColumn}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>

          {rows.length === 0 ? (
            <p style={{ color: '#64748b' }}>No data uploaded yet.</p>
          ) : (
            <>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      {columns.map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentRows.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length} style={{ textAlign: 'center', color: '#64748b' }}>
                          No matching rows found.
                        </td>
                      </tr>
                    ) : (
                      currentRows.map((row, rowIndex) => (
                        <tr key={(currentPage - 1) * itemsPerPage + rowIndex}>
                          {columns.map((col) => (
                            <td key={col}>{row[col]}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {filteredRows.length > 0 && (
                <div
                  className="pagination-controls"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '16px',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label htmlFor="rows-per-page" style={{ fontSize: '14px' }}>
                      Rows per page:
                    </label>
                    <select
                      id="rows-per-page"
                      className="column-select"
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    >
                      Previous
                    </button>
                    <span style={{ fontSize: '14px' }}>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;