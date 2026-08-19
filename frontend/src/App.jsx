import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit2, Users, Building2, Briefcase, DollarSign, Mail } from 'lucide-react';

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    position: '',
    salary: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchEmployees = async (searchTerm = '') => {
    setIsLoading(true);
    try {
      const url = searchTerm ? `/api/employees/?search=${encodeURIComponent(searchTerm)}` : '/api/employees/';
      const res = await fetch(url);
      const data = await res.json();
      setEmployees(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees(search);
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/employees/${editingId}/` : '/api/employees/';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({ first_name: '', last_name: '', email: '', department: '', position: '', salary: '' });
        fetchEmployees(search);
      } else {
        const errorData = await res.json();
        alert("Validation error: " + JSON.stringify(errorData));
      }
    } catch (err) {
      console.error("Failed to save employee:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      const res = await fetch(`/api/employees/${id}/`, { method: 'DELETE' });
      if (res.ok) fetchEmployees(search);
    } catch (err) {
      console.error("Failed to delete employee:", err);
    }
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setFormData({
      first_name: emp.first_name,
      last_name: emp.last_name,
      email: emp.email,
      department: emp.department,
      position: emp.position,
      salary: emp.salary
    });
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Top Header Card */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-800/90 p-6 rounded-2xl border border-slate-700/70 shadow-xl backdrop-blur-sm">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Employee Hub</h1>
              <p className="text-sm text-slate-400">Manage, track, and search workforce records</p>
            </div>
          </div>
          <button 
            onClick={() => { 
              setEditingId(null); 
              setFormData({ first_name: '', last_name: '', email: '', department: '', position: '', salary: '' }); 
              setIsModalOpen(true); 
            }}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-600/20 transition duration-150 ease-in-out cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Add Employee</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, department, or job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
          />
        </div>

        {/* Employee Table */}
        <div className="bg-slate-800/90 rounded-2xl border border-slate-700/70 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/80 bg-slate-800/50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="p-4 pl-6">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Position</th>
                  <th className="p-4">Salary</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 text-sm">
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-400">Loading employees...</td>
                  </tr>
                ) : employees.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-12 text-center text-slate-400">
                      <Users className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                      <p className="text-base font-medium">No employees found.</p>
                      <p className="text-xs text-slate-500 mt-1">Add your first employee to populate this list.</p>
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="p-4 pl-6 font-semibold text-slate-100">{emp.first_name} {emp.last_name}</td>
                      <td className="p-4 text-slate-300 flex items-center gap-1.5 mt-1">
                        <Mail className="w-4 h-4 text-slate-500" />
                        <span>{emp.email}</span>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-700/70 text-indigo-300 border border-slate-600/50 rounded-full text-xs font-medium">
                          <Building2 className="w-3 h-3" />
                          {emp.department}
                        </span>
                      </td>
                      <td className="p-4 text-slate-300">
                        <span className="inline-flex items-center gap-1.5 text-slate-300">
                          <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                          {emp.position}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-medium text-emerald-400">${Number(emp.salary).toLocaleString()}</td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button 
                          onClick={() => openEdit(emp)} 
                          title="Edit"
                          className="p-2 hover:bg-slate-700 text-slate-400 hover:text-indigo-400 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(emp.id)} 
                          title="Delete"
                          className="p-2 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create / Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                <h2 className="text-xl font-bold text-slate-100">{editingId ? 'Edit Employee Record' : 'Create New Employee'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200 text-sm">✕</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1 block">First Name</label>
                    <input 
                      required 
                      placeholder="Jane" 
                      value={formData.first_name} 
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1 block">Last Name</label>
                    <input 
                      required 
                      placeholder="Doe" 
                      value={formData.last_name} 
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1 block">Email Address</label>
                  <input 
                    required 
                    type="email" 
                    placeholder="jane.doe@company.com" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1 block">Department</label>
                    <input 
                      required 
                      placeholder="Engineering" 
                      value={formData.department} 
                      onChange={(e) => setFormData({...formData, department: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1 block">Job Position</label>
                    <input 
                      required 
                      placeholder="Senior Fullstack Dev" 
                      value={formData.position} 
                      onChange={(e) => setFormData({...formData, position: e.target.value})} 
                      className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1 block">Annual Salary ($)</label>
                  <input 
                    required 
                    type="number" 
                    step="0.01" 
                    placeholder="95000" 
                    value={formData.salary} 
                    onChange={(e) => setFormData({...formData, salary: e.target.value})} 
                    className="w-full bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono" 
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-3 border-t border-slate-700">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-600 transition"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition shadow-md shadow-indigo-600/20"
                  >
                    {editingId ? 'Update Record' : 'Save Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
