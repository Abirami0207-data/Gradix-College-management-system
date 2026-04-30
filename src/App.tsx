import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  CalendarCheck, 
  GraduationCap, 
  LogOut, 
  Plus, 
  Search, 
  ChevronRight,
  Menu,
  X,
  UserCircle,
  BarChart3,
  ClipboardList,
  CreditCard,
  Trash2,
  Edit2,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function ConfirmDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirm Delete", 
  message = "Are you sure you want to delete this record? This action cannot be undone." 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onConfirm: () => void, 
  title?: string, 
  message?: string 
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm" 
            onClick={onClose} 
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            exit={{ scale: 0.95, opacity: 0 }} 
            className="relative bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 w-full max-w-md"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-500">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-zinc-900">{title}</h3>
                <p className="text-zinc-500 text-sm">{message}</p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={onClose} className="px-4">No, Cancel</Button>
              <Button variant="primary" className="bg-red-500 hover:bg-red-600 border-red-500 text-white px-4" onClick={() => { onConfirm(); onClose(); }}>Yes, Delete</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Dialog({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  title: string, 
  children: React.ReactNode 
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm" 
            onClick={onClose} 
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            exit={{ scale: 0.95, opacity: 0 }} 
            className="relative bg-white rounded-2xl shadow-2xl border border-zinc-200 p-6 w-full max-w-lg"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-zinc-900">{title}</h3>
              <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// Types
type Role = 'staff' | 'student';

interface User {
  id: number;
  username: string;
  role: Role;
  full_name: string;
}

interface Department {
  id: number;
  name: string;
}

interface Batch {
  id: number;
  name: string;
}

interface Student {
  id: number;
  user_id: number;
  dept_id: number;
  batch_id: number;
  roll_no: string;
  username: string;
  full_name: string;
  dept_name: string;
  batch_name: string;
  plain_password?: string;
}

interface AttendanceRecord {
  id: number;
  student_id: number;
  date: string;
  status: 'present' | 'absent';
  semester: number;
  subject: string;
  full_name: string;
  roll_no: string;
}

interface MarkRecord {
  id: number;
  student_id: number;
  subject: string;
  subject_code?: string;
  semester: number;
  internal1: string | number;
  internal2: string | number;
  uni_internal: string | number;
  uni_external: string | number;
  full_name: string;
  roll_no: string;
  dept_name: string;
}

interface Subject {
  id: number;
  name: string;
  code?: string;
}

interface FeeRecord {
  id: number;
  student_id: number;
  total_amount: number;
  paid_amount: number;
  status: 'pending' | 'successful';
  year: number;
  full_name: string;
  roll_no: string;
  dept_name: string;
}

// Components
const Button = ({ className, variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' }) => {
  const variants = {
    primary: 'bg-amber-500 text-black hover:bg-amber-600 font-bold shadow-sm',
    secondary: 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-zinc-200',
    outline: 'bg-transparent border-2 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white',
    ghost: 'bg-transparent text-zinc-900 font-bold hover:text-amber-600 hover:bg-zinc-100',
  };
  return (
    <button 
      className={cn('px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2', variants[variant], className)} 
      {...props} 
    />
  );
};

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className={cn('w-full bg-white border border-zinc-200 rounded-lg px-4 py-2 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all placeholder:text-zinc-500', className)} 
    {...props} 
  />
);

const Select = ({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="relative">
    <select 
      className={cn('w-full bg-white border border-zinc-200 rounded-lg px-4 py-2 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all appearance-none cursor-pointer pr-10', className)} 
      {...props}
    >
      {children}
    </select>
    <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-zinc-900">
      <ChevronRight size={16} className="rotate-90" />
    </div>
  </div>
);

const Card = ({ className, children }: { className?: string, children: React.ReactNode }) => (
  <div className={cn('bg-white border border-zinc-200 rounded-xl p-6 shadow-sm', className)}>
    {children}
  </div>
);

// Main App
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [view, setView] = useState<'dashboard' | 'students' | 'attendance' | 'marks' | 'settings'>(token && user?.role === 'student' ? 'attendance' : 'dashboard');

  useEffect(() => {
    if (user?.role === 'student' && view === 'dashboard') {
      setView('attendance');
    }
  }, [user, view]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  // Auth
  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);
    
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    if (res.ok) {
      const result = await res.json();
      setToken(result.token);
      setUser(result.user);
      localStorage.setItem('token', result.token);
    } else {
      let errorMessage = 'Invalid credentials';
      try {
        const err = await res.json();
        errorMessage = err.error || errorMessage;
      } catch (e) {
        // Not JSON
      }
      alert(errorMessage);
    }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center p-4 selection:bg-amber-500/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.05),transparent_50%)]" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500 text-black mb-4 shadow-lg shadow-amber-500/20">
              <GraduationCap size={32} />
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-amber-500 italic">GRADIX</h1>
            <p className="text-zinc-900 font-bold mt-2">College Management System</p>
          </div>
          
          <Card className="shadow-xl border-zinc-200">
            <form onSubmit={login} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-600 mb-1">Username</label>
                <Input name="username" placeholder="Enter your username" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-600 mb-1">Password</label>
                <Input name="password" type="password" placeholder="••••••••" required />
              </div>
              <Button type="submit" className="w-full mt-6 h-12" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-zinc-200 transition-transform duration-300 lg:relative lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full"
      )}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-black flex items-center justify-center shadow-lg shadow-amber-500/20">
              <GraduationCap size={24} />
            </div>
            <span className="text-2xl font-black tracking-tighter text-amber-500 italic">GRADIX</span>
          </div>

          <nav className="flex-1 space-y-1">
            {user?.role === 'staff' && (
              <>
                <SidebarItem 
                  icon={<LayoutDashboard size={20} />} 
                  label="Dashboard" 
                  active={view === 'dashboard'} 
                  onClick={() => setView('dashboard')} 
                />
                <SidebarItem 
                  icon={<BookOpen size={20} />} 
                  label="Departments" 
                  active={view === 'settings'} 
                  onClick={() => setView('settings')} 
                />
                <SidebarItem 
                  icon={<Users size={20} />} 
                  label="Students" 
                  active={view === 'students'} 
                  onClick={() => setView('students')} 
                />
                <SidebarItem 
                  icon={<CalendarCheck size={20} />} 
                  label="Attendance" 
                  active={view === 'attendance'} 
                  onClick={() => setView('attendance')} 
                />
                <SidebarItem 
                  icon={<ClipboardList size={20} />} 
                  label="Marks Entry" 
                  active={view === 'marks'} 
                  onClick={() => setView('marks')} 
                />
                <SidebarItem 
                  icon={<CreditCard size={20} />} 
                  label="Fees Payment" 
                  active={view === 'fees'} 
                  onClick={() => setView('fees')} 
                />
              </>
            )}
            {user?.role === 'student' && (
              <>
                <SidebarItem 
                  icon={<CalendarCheck size={20} />} 
                  label="My Attendance" 
                  active={view === 'attendance'} 
                  onClick={() => setView('attendance')} 
                />
                <SidebarItem 
                  icon={<ClipboardList size={20} />} 
                  label="My Marks" 
                  active={view === 'marks'} 
                  onClick={() => setView('marks')} 
                />
                <SidebarItem 
                  icon={<CreditCard size={20} />} 
                  label="My Fees" 
                  active={view === 'fees'} 
                  onClick={() => setView('fees')} 
                />
              </>
            )}
          </nav>

          <div className="pt-6 border-t border-zinc-200">
            <div className="flex items-center gap-3 mb-4 px-3">
              <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-amber-500 border border-zinc-200">
                <UserCircle size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-zinc-900 truncate">{user?.full_name}</p>
                <p className="text-xs text-zinc-900 capitalize font-bold">{user?.role}</p>
              </div>
            </div>
            <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50" onClick={logout}>
              <LogOut size={20} />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white/80 border-b border-zinc-200 flex items-center justify-between px-6 backdrop-blur-md sticky top-0 z-40">
          <button className="lg:hidden text-zinc-900 hover:text-amber-500" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {view === 'dashboard' && <Dashboard user={user} token={token} />}
              {view === 'students' && <StudentManagement token={token} />}
              {view === 'attendance' && <AttendanceManagement user={user} token={token} />}
              {view === 'marks' && <MarksManagement user={user} token={token} />}
              {view === 'fees' && <FeesManagement user={user} token={token} />}
              {view === 'settings' && <Settings token={token} user={user} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
        active 
          ? "bg-amber-50 text-amber-600 font-bold shadow-sm" 
          : "text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 font-bold"
      )}
    >
      <span className={cn("transition-transform duration-200", active ? "scale-110" : "group-hover:scale-110")}>
        {icon}
      </span>
      <span className="text-sm">{label}</span>
      {active && <ChevronRight size={16} className="ml-auto" />}
    </button>
  );
}

// Sub-components for views
function Dashboard({ user, token }: { user: User | null, token: string | null }) {
  const [studentCount, setStudentCount] = useState<number>(0);
  const [deptCount, setDeptCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [sRes, dRes] = await Promise.all([
          fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);
        
        if (sRes.ok) {
          const students = await sRes.json();
          setStudentCount(students.length);
        }
        if (dRes.ok) {
          const depts = await dRes.json();
          setDeptCount(depts.length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-zinc-900">Welcome back, {user?.full_name}</h2>
          <p className="text-zinc-900 font-bold">Here's what's happening in Gradix today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard icon={<Users className="text-amber-600" />} label="Total Students" value={studentCount.toString()} />
        <StatCard icon={<BarChart3 className="text-amber-600" />} label="Departments" value={deptCount.toString()} />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <Card className="flex items-center gap-4 border-zinc-200 shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-xs text-zinc-900 font-bold uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-zinc-900">{value}</p>
      </div>
    </Card>
  );
}

function StudentManagement({ token }: { token: string | null }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [depts, setDepts] = useState<Department[]>([]);
  const [batch, setBatch] = useState<Batch[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchData = async () => {
    const [sRes, dRes, bRes] = await Promise.all([
      fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/batch', { headers: { 'Authorization': `Bearer ${token}` } }),
    ]);
    if (sRes.ok) {
      const data = await sRes.json();
      console.log('Fetched students:', data);
      setStudents(data);
    }
    if (dRes.ok) setDepts(await dRes.json());
    if (bRes.ok) setBatch(await bRes.json());
  };

  useEffect(() => { fetchData(); }, [token]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);
    
    const url = editing ? `/api/students/${editing.id}` : '/api/students';
    const method = editing ? 'PUT' : 'POST';

    console.log('Submitting student data:', data);
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      setShowAdd(false);
      setEditing(null);
      fetchData();
    } else {
      const err = await res.json();
      alert(err.error || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    const res = await fetch(`/api/students/${deleteId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.ok) {
      fetchData();
    } else {
      alert('Failed to delete student');
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-900">Student Directory</h2>
        <div className="flex gap-4">
          <Select className="w-48" value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
            <option value="">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select className="w-48" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
            <option value="">All Batch</option>
            {batch.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          <Button onClick={() => setShowAdd(true)}>
            <Plus size={20} />
            <span>Add Student</span>
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden p-0 border-zinc-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-zinc-600 text-xs uppercase tracking-wider border-b border-zinc-200">
              <tr>
                <th className="px-6 py-4 font-bold">Roll No</th>
                <th className="px-6 py-4 font-bold">Name</th>
                <th className="px-6 py-4 font-bold">Department</th>
                <th className="px-6 py-4 font-bold">Batch</th>
                <th className="px-6 py-4 font-bold">Password</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {students.filter(s => {
                const deptMatch = !selectedDept || s.dept_id === parseInt(selectedDept);
                const batchMatch = !selectedBatch || s.batch_id === parseInt(selectedBatch);
                return deptMatch && batchMatch;
              }).map(s => (
                <tr key={s.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-amber-600">{s.roll_no}</td>
                  <td className="px-6 py-4 font-bold text-zinc-900">{s.full_name}</td>
                  <td className="px-6 py-4 text-zinc-600 font-medium">{s.dept_name}</td>
                  <td className="px-6 py-4 text-zinc-600 font-medium">{s.batch_name}</td>
                  <td className="px-6 py-4 font-mono text-zinc-500 text-xs">{s.plain_password || '********'}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" className="px-3 py-1.5 text-xs font-bold" onClick={() => { setEditing(s); setShowAdd(true); }}>
                        Edit
                      </Button>
                      <Button variant="ghost" className="px-3 py-1.5 text-red-500 hover:bg-red-50" onClick={() => setDeleteId(s.id)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      
      <ConfirmDialog 
        isOpen={deleteId !== null} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete}
        message="Are you sure you want to delete this student? All their records (attendance, marks, fees) will also be deleted."
      />

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/50 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-lg">
            <Card className="border-zinc-200 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900">{editing ? 'Edit Student' : 'Add New Student'}</h3>
                <button onClick={() => { setShowAdd(false); setEditing(null); }} className="text-zinc-400 hover:text-zinc-900">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!editing && (
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Password</label>
                    <Input name="password" type="password" required />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1.5">Full Name</label>
                  <Input name="full_name" defaultValue={editing?.full_name} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Roll No</label>
                    <Input name="roll_no" defaultValue={editing?.roll_no} required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Department</label>
                    <Select name="dept_id" defaultValue={editing?.dept_id} required>
                      <option value="">Select Dept</option>
                      {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1.5">Batch</label>
                  <Select name="batch_id" defaultValue={editing?.batch_id} required>
                    <option value="">Select Batch</option>
                    {batch.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </Select>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button type="button" variant="secondary" className="flex-1" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
                  <Button type="submit" className="flex-1">{editing ? 'Update' : 'Create'} Student</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function AttendanceManagement({ user, token }: { user: User | null, token: string | null }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [depts, setDepts] = useState<Department[]>([]);
  const [batch, setBatch] = useState<Batch[]>([]);
  const [records, setRecords] = useState<Record<number, 'present' | 'absent' | 'half-day'>>({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [semester, setSemester] = useState<number>(1);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [report, setReport] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [viewMode, setViewMode] = useState<'mark' | 'report'>(user?.role === 'staff' ? 'mark' : 'report');
  const [markedStudentIds, setMarkedStudentIds] = useState<Set<number>>(new Set());

  const fetchStudents = async (skipReset = false) => {
    const [sRes, dRes, bRes, subRes, aRes] = await Promise.all([
      fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/batch', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/subjects', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch(`/api/attendance/report?date=${date}&semester=${semester}`, { headers: { 'Authorization': `Bearer ${token}` } }),
    ]);
    if (sRes.ok) {
      const data = await sRes.json();
      setStudents(data);
      
      // Check if attendance is already marked for these students on this date
      if (aRes.ok) {
        const markedRecords = await aRes.json();
        const markedMap: any = {};
        const markedIds = new Set<number>();
        markedRecords.forEach((r: any) => {
          markedMap[r.student_id] = r.status;
          markedIds.add(r.student_id);
        });
        
        if (!skipReset) {
          setMarkedStudentIds(new Set());
        } else {
          setMarkedStudentIds(markedIds);
        }
        
        const initial: any = { ...markedMap };
        data.forEach((s: any) => {
          if (!markedMap[s.id]) {
            initial[s.id] = 'present';
          }
        });
        setRecords(initial);
      }
    }
    if (dRes.ok) setDepts(await dRes.json());
    if (bRes.ok) setBatch(await bRes.json());
    if (subRes.ok) setSubjects(await subRes.json());
  };

  const fetchReport = async () => {
    let url = user?.role === 'student' ? `/api/attendance/stats?student_id=${user.id}` : '/api/attendance/stats';
    if (semester) {
      url += (url.includes('?') ? '&' : '?') + `semester=${semester}`;
    }
    const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
    if (res.ok) setReport(await res.json());
  };

  useEffect(() => {
    if (viewMode === 'mark') fetchStudents();
    else fetchReport();
  }, [viewMode, token, semester, date, selectedDept, selectedBatch]);

  const submitAttendance = async () => {
    const recordsToSubmit = currentViewStudents.map(s => ({
      student_id: s.id,
      status: records[s.id] || 'present'
    }));

    if (recordsToSubmit.length === 0) {
      alert('No students in current view.');
      return;
    }

    const payload = {
      date,
      semester,
      subject: 'General',
      subject_code: '',
      records: recordsToSubmit
    };
    const res = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      alert('Attendance updated successfully');
      fetchStudents(true);
    }
  };

  const currentViewStudents = students.filter(s => {
    const deptMatch = !selectedDept || s.dept_id === parseInt(selectedDept);
    const batchMatch = !selectedBatch || s.batch_id === parseInt(selectedBatch);
    return deptMatch && batchMatch;
  });

  const allMarkedInView = currentViewStudents.length > 0 && currentViewStudents.every(s => markedStudentIds.has(s.id));
  const someMarkedInView = currentViewStudents.some(s => markedStudentIds.has(s.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-900">Attendance Tracking</h2>
        <div className="flex gap-4">
          <Select className="w-32" value={semester} onChange={e => setSemester(parseInt(e.target.value))}>
            {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Sem {s}</option>)}
          </Select>
          {user?.role === 'staff' && (
            <div className="flex bg-zinc-100 rounded-lg p-1 border border-zinc-200">
              <button 
                className={cn("px-4 py-1.5 rounded-md text-sm font-bold transition-all", viewMode === 'mark' ? "bg-white text-amber-600 shadow-sm" : "text-zinc-700 hover:text-zinc-900")}
                onClick={() => setViewMode('mark')}
              >
                Mark
              </button>
              <button 
                className={cn("px-4 py-1.5 rounded-md text-sm font-bold transition-all", viewMode === 'report' ? "bg-white text-amber-600 shadow-sm" : "text-zinc-700 hover:text-zinc-900")}
                onClick={() => setViewMode('report')}
              >
                Report
              </button>
            </div>
          )}
        </div>
      </div>

      {user?.role === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
            <option value="">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
            <option value="">All Batch</option>
            {batch.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        </div>
      )}

      {viewMode === 'mark' ? (
        <Card className="space-y-6 border-zinc-200 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1.5">Attendance Date</label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="pt-6">
              <Button 
                className="w-full" 
                onClick={submitAttendance} 
                disabled={currentViewStudents.length === 0}
              >
                {someMarkedInView ? 'Update Attendance' : 'Submit Attendance'}
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-zinc-900 text-xs uppercase border-b border-zinc-200">
                <tr>
                  <th className="pb-4 font-bold">Roll No</th>
                  <th className="pb-4 font-bold">Student Name</th>
                  <th className="pb-4 font-bold text-center">Status</th>
                </tr>
              </thead>
                <tbody className="divide-y divide-zinc-100">
                  {currentViewStudents.map(s => (
                    <tr key={s.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-4 font-mono font-bold text-amber-600">
                        <div className="flex items-center gap-2">
                          {s.roll_no}
                          {markedStudentIds.has(s.id) && (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold">Saved</span>
                              <button 
                                onClick={() => {
                                  const newSet = new Set(markedStudentIds);
                                  newSet.delete(s.id);
                                  setMarkedStudentIds(newSet);
                                }}
                                className="text-zinc-400 hover:text-amber-600 transition-colors"
                                title="Edit Attendance"
                              >
                                <Edit2 size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 font-bold text-zinc-900">{s.full_name}</td>
                      <td className="py-4">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => setRecords(prev => ({ ...prev, [s.id]: 'present' }))}
                            disabled={markedStudentIds.has(s.id)}
                            className={cn(
                              "px-4 py-1.5 rounded-full text-xs font-bold transition-all", 
                              records[s.id] === 'present' ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                              markedStudentIds.has(s.id) && "opacity-50 cursor-not-allowed"
                            )}
                          >
                            Present
                          </button>
                          <button 
                            onClick={() => setRecords(prev => ({ ...prev, [s.id]: 'absent' }))}
                            disabled={markedStudentIds.has(s.id)}
                            className={cn(
                              "px-4 py-1.5 rounded-full text-xs font-bold transition-all", 
                              records[s.id] === 'absent' ? "bg-red-100 text-red-700" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                              markedStudentIds.has(s.id) && "opacity-50 cursor-not-allowed"
                            )}
                          >
                            Absent
                          </button>
                          <button 
                            onClick={() => setRecords(prev => ({ ...prev, [s.id]: 'half-day' }))}
                            disabled={markedStudentIds.has(s.id)}
                            className={cn(
                              "px-4 py-1.5 rounded-full text-xs font-bold transition-all", 
                              records[s.id] === 'half-day' ? "bg-amber-100 text-amber-700" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                              markedStudentIds.has(s.id) && "opacity-50 cursor-not-allowed"
                            )}
                          >
                            Half Day
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-0 overflow-hidden border-zinc-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 text-zinc-900 text-xs uppercase border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-4 font-bold">Register No</th>
                  <th className="px-6 py-4 font-bold">Name</th>
                  <th className="px-6 py-4 font-bold">Department</th>
                  <th className="px-6 py-4 font-bold">Present Days</th>
                  <th className="px-6 py-4 font-bold">Total Days</th>
                  <th className="px-6 py-4 font-bold">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {report.filter((r: any) => {
                  const student = students.find(s => s.id === r.student_id);
                  if (!student) return true;
                  const deptMatch = !selectedDept || student.dept_id === parseInt(selectedDept);
                  const batchMatch = !selectedBatch || student.batch_id === parseInt(selectedBatch);
                  return deptMatch && batchMatch;
                }).map((r: any) => (
                  <tr key={r.student_id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-amber-600">{r.roll_no}</td>
                    <td className="px-6 py-4 font-bold text-zinc-900">{r.full_name}</td>
                    <td className="px-6 py-4 text-zinc-900 font-bold">{(r as any).dept_name}</td>
                    <td className="px-6 py-4 text-zinc-900 font-bold">{r.present_days}</td>
                    <td className="px-6 py-4 text-zinc-900 font-bold">{r.total_days}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden min-w-20">
                          <div 
                            className={cn("h-full rounded-full transition-all duration-500", (r.present_days / (r.total_days || 1)) > 0.75 ? "bg-emerald-500" : "bg-amber-500")}
                            style={{ width: `${(r.present_days / (r.total_days || 1)) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-600 min-w-10">
                          {((r.present_days / (r.total_days || 1)) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function MarksManagement({ user, token }: { user: User | null, token: string | null }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [depts, setDepts] = useState<Department[]>([]);
  const [batch, setBatch] = useState<Batch[]>([]);
  const [semester, setSemester] = useState<number | 'all'>(1);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [selectedStudentFilter, setSelectedStudentFilter] = useState<string>('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingMark, setEditingMark] = useState<MarkRecord | null>(null);
  const [showFailOnly, setShowFailOnly] = useState(false);

  const getMarkValue = (val: any) => {
    if (val === 'ab') return 0;
    return parseInt(val) || 0;
  };

  const isPass = (m: MarkRecord) => {
    const ui = m.uni_internal === 'ab' ? 0 : parseInt(m.uni_internal as any) || 0;
    const ue = m.uni_external === 'ab' ? 0 : parseInt(m.uni_external as any) || 0;
    return ui >= 15 && ue >= 30;
  };

  const fetchData = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      let url = '/api/marks';
      const params = [];
      if (user?.role === 'student') params.push(`student_id=${user.id}`);
      if (semester && semester !== 'all') params.push(`semester=${semester}`);
      if (params.length) url += '?' + params.join('&');

      const [sRes, mRes, subRes, dRes, bRes] = await Promise.all([
        fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(url, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/subjects', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/batch', { headers: { 'Authorization': `Bearer ${token}` } }),
      ]);

      if (sRes.ok) setStudents(await sRes.json());
      
      if (mRes.ok) {
        try {
          const data = await mRes.json();
          setMarks(data);
        } catch (e) {
          console.error('Failed to parse marks JSON', e);
        }
      } else {
        const err = await mRes.json().catch(() => ({ error: 'Failed to fetch marks' }));
        console.error('Marks fetch error:', err);
      }

      if (subRes.ok) setSubjects(await subRes.json());
      if (dRes.ok) setDepts(await dRes.json());
      if (bRes.ok) setBatch(await bRes.json());
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [token, semester, user]);

  const filteredMarks = marks.filter(m => {
    const student = students.find(s => s.id === m.student_id);
    if (!student) return true;
    const deptMatch = !selectedDept || student.dept_id === parseInt(selectedDept);
    const batchMatch = !selectedBatch || student.batch_id === parseInt(selectedBatch);
    const studentMatch = !selectedStudentFilter || m.student_id === parseInt(selectedStudentFilter);
    const subjectMatch = !selectedSubjectFilter || m.subject === selectedSubjectFilter;
    const failMatch = !showFailOnly || !isPass(m);
    return deptMatch && batchMatch && studentMatch && subjectMatch && failMatch;
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/marks/${deleteId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchData();
    setDeleteId(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData);
      
      // Validation
      const i1 = getMarkValue(data.internal1);
      const i2 = getMarkValue(data.internal2);
      const ui = getMarkValue(data.uni_internal);
      const ue = getMarkValue(data.uni_external);

      if (i1 > 15 || i2 > 15 || ui > 25 || ue > 75) {
        alert('Enter valid number');
        setIsSubmitting(false);
        return;
      }

      const payload = {
        ...data,
        student_id: parseInt(data.student_id as string),
        semester: parseInt(data.semester as string),
        internal1: data.internal1 as string,
        internal2: data.internal2 as string,
        uni_internal: data.uni_internal as string,
        uni_external: data.uni_external as string,
        subject_code: subjects.find(s => s.name === data.subject)?.code || ''
      };

      const res = await fetch('/api/marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowAdd(false);
        alert('Record saved successfully!');
        // If the saved mark is for a different semester, switch to that semester to show it
        const savedSemester = payload.semester;
        if (savedSemester !== semester) {
          setSemester(savedSemester);
        } else {
          fetchData();
        }
      } else {
        let errorMessage = 'Failed to save record';
        try {
          const err = await res.json();
          errorMessage = err.error || errorMessage;
        } catch (e) {
          // Response was not JSON (likely HTML error page)
        }
        alert(errorMessage);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: number, updates: Partial<MarkRecord>) => {
    const mark = marks.find(m => m.id === id);
    if (!mark) return;
    
    const payload = { ...mark, ...updates };

    // Validation
    const i1 = getMarkValue(payload.internal1);
    const i2 = getMarkValue(payload.internal2);
    const ui = getMarkValue(payload.uni_internal);
    const ue = getMarkValue(payload.uni_external);

    if (i1 > 15 || i2 > 15 || ui > 25 || ue > 75) {
      alert('Enter valid number');
      return;
    }

    // If subject changed, update subject_code too
    if (updates.subject) {
      payload.subject_code = subjects.find(s => s.name === updates.subject)?.code || '';
    }

    const res = await fetch(`/api/marks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingMark(null);
      fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-900">Academic Performance</h2>
        <div className="flex gap-4">
          <Select className="w-32" value={semester} onChange={e => setSemester(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}>
            <option value="all">All Sems</option>
            {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Sem {s}</option>)}
          </Select>
          {user?.role === 'staff' && (
            <Button onClick={() => setShowAdd(!showAdd)}>
              {showAdd ? <X size={20} /> : <Plus size={20} />}
              <span>{showAdd ? 'Close Form' : 'Enter Marks'}</span>
            </Button>
          )}
        </div>
      </div>

      {user?.role === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Select value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
            <option value="">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
            <option value="">All Batch</option>
            {batch.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-zinc-200 rounded-lg">
            <input 
              type="checkbox" 
              id="failFilter"
              checked={showFailOnly} 
              onChange={e => setShowFailOnly(e.target.checked)}
              className="w-4 h-4 text-amber-600 border-zinc-300 rounded focus:ring-amber-500"
            />
            <label htmlFor="failFilter" className="text-sm font-bold text-zinc-900 cursor-pointer">
              Show Fail Only
            </label>
          </div>
        </div>
      )}

      {showAdd && user?.role === 'staff' && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden">
          <Card className="border-zinc-200 shadow-sm">
            <h3 className="text-xl font-bold mb-6 text-zinc-900">Enter Subject Marks</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">Select Student</label>
                <Select name="student_id" required>
                  <option value="">Choose Student...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.roll_no} - {s.full_name}</option>)}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">Semester</label>
                <Select name="semester" defaultValue={semester} required>
                  {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Sem {s}</option>)}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">Subject Name</label>
                <Select name="subject" required>
                  <option value="">Select Subject...</option>
                  {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </Select>
              </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Internal 1 (15)</label>
                    <Input name="internal1" type="text" placeholder="0-15 or ab" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Internal 2 (15)</label>
                    <Input name="internal2" type="text" placeholder="0-15 or ab" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Uni Internal (25)</label>
                    <Input name="uni_internal" type="text" placeholder="0-25 or ab" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1.5">Uni External (75)</label>
                    <Input name="uni_external" type="text" placeholder="0-75 or ab" required />
                  </div>
                </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Record'}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      <Card className="p-0 overflow-hidden border-zinc-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-zinc-900 text-xs uppercase border-b border-zinc-200">
              <tr>
                <th className="px-6 py-4 font-bold">Register No</th>
                <th className="px-6 py-4 min-w-50 font-bold">
                  <div className="flex flex-col gap-1">
                    <span>Name</span>
                    {user?.role === 'staff' && (
                      <select 
                        className="bg-white border border-zinc-200 rounded text-[10px] p-1 w-full focus:ring-amber-500 text-zinc-900 font-bold"
                        value={selectedStudentFilter}
                        onChange={e => setSelectedStudentFilter(e.target.value)}
                      >
                        <option value="">All Students</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
                      </select>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 font-bold">Department</th>
                <th className="px-6 py-4 font-bold">Subject Code</th>
                <th className="px-6 py-4 min-w-50 font-bold">
                  <div className="flex flex-col gap-1">
                    <span>Subject</span>
                    {user?.role === 'staff' && (
                      <select 
                        className="bg-white border border-zinc-200 rounded text-[10px] p-1 w-full focus:ring-amber-500 text-zinc-900 font-bold"
                        value={selectedSubjectFilter}
                        onChange={e => setSelectedSubjectFilter(e.target.value)}
                      >
                        <option value="">All Subjects</option>
                        {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 font-bold">I1</th>
                <th className="px-6 py-4 font-bold">I2</th>
                <th className="px-6 py-4 font-bold">Uni Int</th>
                <th className="px-6 py-4 font-bold">Uni Ext</th>
                <th className="px-6 py-4 font-bold">Total</th>
                <th className="px-6 py-4 font-bold">Result</th>
                {user?.role === 'staff' && <th className="px-6 py-4 font-bold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={user?.role === 'staff' ? 12 : 11} className="px-6 py-12 text-center text-zinc-900 font-bold">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <span>Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredMarks.length === 0 ? (
                <tr>
                  <td colSpan={user?.role === 'staff' ? 12 : 11} className="px-6 py-12 text-center text-zinc-900 font-bold">
                    <div className="flex flex-col items-center gap-2">
                      <ClipboardList size={40} className="opacity-20" />
                      <p>No academic records found for Sem {semester}</p>
                      {user?.role === 'staff' && <p className="text-xs">Use the "Enter Marks" button to add a new record.</p>}
                    </div>
                  </td>
                </tr>
              ) : filteredMarks.map(m => (
                <tr key={m.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-amber-600">{m.roll_no}</td>
                  <td className="px-6 py-4 font-bold text-zinc-900">{m.full_name}</td>
                  <td className="px-6 py-4 text-zinc-900 font-bold">{m.dept_name}</td>
                  <td className="px-6 py-4 font-mono font-bold text-amber-600">{m.subject_code}</td>
                  <td className="px-6 py-4 text-zinc-900 font-bold">{m.subject}</td>
                  <td className="px-6 py-4">
                    {user?.role === 'staff' ? (
                      <input 
                        type="text" 
                        className={cn("bg-transparent border-none focus:ring-0 p-0 text-sm w-12 font-mono font-bold", getMarkValue(m.internal1) < 6 ? "text-red-500" : "text-emerald-600")}
                        value={m.internal1}
                        onChange={(e) => handleUpdate(m.id, { internal1: e.target.value })}
                      />
                    ) : (
                      <span className={cn("font-mono font-bold", getMarkValue(m.internal1) < 6 ? "text-red-500" : "text-emerald-600")}>{m.internal1}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {user?.role === 'staff' ? (
                      <input 
                        type="text" 
                        className={cn("bg-transparent border-none focus:ring-0 p-0 text-sm w-12 font-mono font-bold", getMarkValue(m.internal2) < 6 ? "text-red-500" : "text-emerald-600")}
                        value={m.internal2}
                        onChange={(e) => handleUpdate(m.id, { internal2: e.target.value })}
                      />
                    ) : (
                      <span className={cn("font-mono font-bold", getMarkValue(m.internal2) < 6 ? "text-red-500" : "text-emerald-600")}>{m.internal2}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {user?.role === 'staff' ? (
                      <input 
                        type="text" 
                        className={cn("bg-transparent border-none focus:ring-0 p-0 text-sm w-12 font-mono font-bold", getMarkValue(m.uni_internal) < 15 ? "text-red-500" : "text-zinc-900")}
                        value={m.uni_internal}
                        onChange={(e) => handleUpdate(m.id, { uni_internal: e.target.value })}
                      />
                    ) : (
                      <span className={cn("font-mono font-bold", getMarkValue(m.uni_internal) < 15 ? "text-red-500" : "text-zinc-900")}>{m.uni_internal}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {user?.role === 'staff' ? (
                      <input 
                        type="text" 
                        className={cn("bg-transparent border-none focus:ring-0 p-0 text-sm w-12 font-mono font-bold", getMarkValue(m.uni_external) < 30 ? "text-red-500" : "text-zinc-900")}
                        value={m.uni_external}
                        onChange={(e) => handleUpdate(m.id, { uni_external: e.target.value })}
                      />
                    ) : (
                      <span className={cn("font-mono font-bold", getMarkValue(m.uni_external) < 30 ? "text-red-500" : "text-zinc-900")}>{m.uni_external}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-amber-600">
                    {getMarkValue(m.uni_internal) + getMarkValue(m.uni_external)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      isPass(m) ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    )}>
                      {isPass(m) ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                  {user?.role === 'staff' && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          className="px-3 py-1.5 text-amber-600 hover:bg-amber-50" 
                          onClick={() => setEditingMark(m)}
                          title="Update Record"
                        >
                          <RefreshCw size={16} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          className="px-3 py-1.5 text-red-500 hover:bg-red-50" 
                          onClick={() => setDeleteId(m.id)}
                          title="Delete Record"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog 
        isOpen={deleteId !== null} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete}
        title="Delete Record"
        message="Are you sure you want to delete this academic record? This action cannot be undone."
      />

      {editingMark && (
        <Dialog isOpen={true} onClose={() => setEditingMark(null)} title="Update Mark">
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleUpdate(editingMark.id, {
              internal1: formData.get('internal1') as string,
              internal2: formData.get('internal2') as string,
              uni_internal: formData.get('uni_internal') as string,
              uni_external: formData.get('uni_external') as string,
            });
          }} className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 mb-4">
              <p className="text-sm font-bold text-amber-900">{editingMark.full_name}</p>
              <p className="text-xs text-amber-700">{editingMark.subject} (Sem {editingMark.semester})</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5 uppercase tracking-wider">Internal 1 (15)</label>
                <Input name="internal1" defaultValue={editingMark.internal1} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5 uppercase tracking-wider">Internal 2 (15)</label>
                <Input name="internal2" defaultValue={editingMark.internal2} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5 uppercase tracking-wider">Uni Internal (25)</label>
                <Input name="uni_internal" defaultValue={editingMark.uni_internal} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5 uppercase tracking-wider">Uni External (75)</label>
                <Input name="uni_external" defaultValue={editingMark.uni_external} required />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" className="flex-1" onClick={() => setEditingMark(null)}>Cancel</Button>
              <Button type="submit" className="flex-1">Update Marks</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

function Settings({ token, user }: { token: string | null, user: User | null }) {
  const [depts, setDepts] = useState<Department[]>([]);
  const [batch, setBatch] = useState<Batch[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [deleteConfig, setDeleteConfig] = useState<{ type: 'departments' | 'batch' | 'subjects', id: number } | null>(null);

  const fetchData = async () => {
    const [dRes, bRes, sRes] = await Promise.all([
      fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/batch', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/subjects', { headers: { 'Authorization': `Bearer ${token}` } }),
    ]);
    if (dRes.ok) setDepts(await dRes.json());
    if (bRes.ok) setBatch(await bRes.json());
    if (sRes.ok) setSubjects(await sRes.json());
  };

  useEffect(() => { fetchData(); }, [token]);

  const deleteItem = async () => {
    if (!deleteConfig) return;
    const { type, id } = deleteConfig;
    const res = await fetch(`/api/${type}/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      fetchData();
    } else {
      const data = await res.json();
      alert(data.error || `Failed to delete ${type.slice(0, -1)}`);
    }
    setDeleteConfig(null);
  };

  const addDept = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name');
    const res = await fetch('/api/departments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name }),
    });
    if (res.ok) fetchData();
  };

  const addBatch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name');
    const res = await fetch('/api/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name }),
    });
    if (res.ok) fetchData();
  };

  const addSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name');
    const code = formData.get('code');
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ name, code }),
    });
    if (res.ok) fetchData();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-zinc-900">Administration Settings</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="space-y-4 border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-900">
            <BookOpen size={20} className="text-amber-600" />
            Departments
          </h3>
          {user?.role === 'staff' && (
            <form onSubmit={addDept} className="flex gap-2">
              <Input name="name" placeholder="New Dept" required />
              <Button type="submit">Add</Button>
            </form>
          )}
          <div className="space-y-2">
            {depts.map(d => (
              <div key={d.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 flex justify-between items-center group">
                <span className="text-sm font-bold text-zinc-900">{d.name}</span>
                {user?.role === 'staff' && (
                  <button 
                    onClick={() => setDeleteConfig({ type: 'departments', id: d.id })}
                    className="text-zinc-900 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-900">
            <Users size={20} className="text-amber-600" />
            Batch
          </h3>
          {user?.role === 'staff' && (
            <form onSubmit={addBatch} className="flex gap-2">
              <Input name="name" placeholder="New Batch" required />
              <Button type="submit">Add</Button>
            </form>
          )}
          <div className="space-y-2">
            {batch.map(b => (
              <div key={b.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 flex justify-between items-center group">
                <span className="text-sm font-bold text-zinc-900">{b.name}</span>
                {user?.role === 'staff' && (
                  <button 
                    onClick={() => setDeleteConfig({ type: 'batch', id: b.id })}
                    className="text-zinc-900 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-900">
            <ClipboardList size={20} className="text-amber-600" />
            Subjects
          </h3>
          {user?.role === 'staff' && (
            <form onSubmit={addSubject} className="flex flex-col gap-2">
              <Input name="name" placeholder="Subject Name" required />
              <div className="flex gap-2">
                <Input name="code" placeholder="Code" required />
                <Button type="submit" className="flex-1">Add</Button>
              </div>
            </form>
          )}
          <div className="space-y-2">
            {subjects.map(s => (
              <div key={s.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 flex justify-between items-center group">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold text-amber-600 uppercase tracking-wider">{s.code}</span>
                  <span className="text-sm font-bold text-zinc-900">{s.name}</span>
                </div>
                {user?.role === 'staff' && (
                  <button 
                    onClick={() => setDeleteConfig({ type: 'subjects', id: s.id })}
                    className="text-zinc-900 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog 
        isOpen={deleteConfig !== null} 
        onClose={() => setDeleteConfig(null)} 
        onConfirm={deleteItem}
        title={`Delete ${deleteConfig?.type.slice(0, -1)}`}
        message={`Are you sure you want to delete this ${deleteConfig?.type.slice(0, -1)}? This action cannot be undone.`}
      />
    </div>
  );
}

function FeesManagement({ user, token }: { user: User | null, token: string | null }) {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [depts, setDepts] = useState<Department[]>([]);
  const [batch, setBatch] = useState<Batch[]>([]);
  const [year, setYear] = useState<number>(1);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<FeeRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchData = async () => {
    let url = `/api/fees?year=${year}`;
    if (user?.role === 'student') url += `&student_id=${user.id}`;
    
    const [fRes, sRes, dRes, bRes] = await Promise.all([
      fetch(url, { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/departments', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/batch', { headers: { 'Authorization': `Bearer ${token}` } }),
    ]);
    if (fRes.ok) setFees(await fRes.json());
    if (sRes.ok) setStudents(await sRes.json());
    if (dRes.ok) setDepts(await dRes.json());
    if (bRes.ok) setBatch(await bRes.json());
  };

  useEffect(() => { fetchData(); }, [token, year, user]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);
    
    const url = editing ? `/api/fees/${editing.id}` : '/api/fees';
    const method = editing ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        ...data,
        student_id: parseInt(data.student_id as string),
        total_amount: parseInt(data.total_amount as string),
        paid_amount: parseInt(data.paid_amount as string),
        year: parseInt(data.year as string),
      }),
    });

    if (res.ok) {
      setShowAdd(false);
      setEditing(null);
      fetchData();
    } else {
      alert('Failed to save fee record');
    }
    setIsSubmitting(false);
  };

  const handleEdit = (fee: FeeRecord) => {
    setEditing(fee);
    setShowAdd(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await fetch(`/api/fees/${deleteId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchData();
    setDeleteId(null);
  };

  const filteredFees = fees.filter(f => {
    const student = students.find(s => s.id === f.student_id);
    if (!student) return true;
    const deptMatch = !selectedDept || student.dept_id === parseInt(selectedDept);
    const batchMatch = !selectedBatch || student.batch_id === parseInt(selectedBatch);
    return deptMatch && batchMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-900">Fees Management</h2>
        <div className="flex gap-4">
          <Select className="w-40" value={year} onChange={e => setYear(parseInt(e.target.value))}>
            <option value={1}>1st Year</option>
            <option value={2}>2nd Year</option>
            <option value={3}>3rd Year</option>
          </Select>
          {user?.role === 'staff' && (
            <Button onClick={() => {
              if (showAdd) {
                setShowAdd(false);
                setEditing(null);
              } else {
                setShowAdd(true);
              }
            }}>
              {showAdd ? <X size={20} /> : <Plus size={20} />}
              <span>{showAdd ? 'Close' : 'Add Fee'}</span>
            </Button>
          )}
        </div>
      </div>

      {user?.role === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
            <option value="">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
          <Select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
            <option value="">All Batch</option>
            {batch.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
        </div>
      )}

      {showAdd && (
        <Card className="border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold mb-4 text-zinc-900">{editing ? 'Edit Fee Record' : 'Add New Fee Record'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1.5">Student</label>
              <Select name="student_id" defaultValue={editing?.student_id} required>
                <option value="">Choose Student...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.roll_no} - {s.full_name}</option>)}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1.5">Year</label>
              <Select name="year" defaultValue={editing?.year || year} required>
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1.5">Total Amount</label>
              <Input name="total_amount" type="number" defaultValue={editing?.total_amount} required />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1.5">Paid Amount</label>
              <Input name="paid_amount" type="number" defaultValue={editing?.paid_amount || "0"} required />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {editing ? 'Update Fee Record' : 'Save Fee Record'}
              </Button>
              {editing && (
                <Button type="button" variant="secondary" onClick={() => { setEditing(null); setShowAdd(false); }}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      <Card className="p-0 overflow-hidden border-zinc-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 text-zinc-900 text-xs uppercase border-b border-zinc-200">
              <tr>
                <th className="px-6 py-4 font-bold">Register No</th>
                <th className="px-6 py-4 font-bold">Name</th>
                <th className="px-6 py-4 font-bold">Department</th>
                <th className="px-6 py-4 font-bold">Year</th>
                <th className="px-6 py-4 font-bold">Total</th>
                <th className="px-6 py-4 font-bold">Paid</th>
                <th className="px-6 py-4 font-bold">Pending</th>
                <th className="px-6 py-4 font-bold">Status</th>
                {user?.role === 'staff' && <th className="px-6 py-4 font-bold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredFees.map(f => (
                <tr key={f.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-amber-600">{f.roll_no}</td>
                  <td className="px-6 py-4 font-bold text-zinc-900">{f.full_name}</td>
                  <td className="px-6 py-4 text-zinc-900 font-bold">{f.dept_name}</td>
                  <td className="px-6 py-4 text-zinc-900 font-bold">{f.year}{f.year === 1 ? 'st' : f.year === 2 ? 'nd' : 'rd'} Year</td>
                  <td className="px-6 py-4 font-mono font-bold text-zinc-900">₹{f.total_amount}</td>
                  <td className="px-6 py-4 font-mono font-bold text-emerald-600">₹{f.paid_amount}</td>
                  <td className="px-6 py-4 font-mono font-bold text-red-600">₹{f.total_amount - f.paid_amount}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      f.status === 'successful' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {f.status}
                    </span>
                  </td>
                  {user?.role === 'staff' && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" className="px-3 py-1.5 text-xs font-bold" onClick={() => handleEdit(f)}>
                          <Edit2 size={16} />
                        </Button>
                        <Button variant="ghost" className="px-3 py-1.5 text-red-500 hover:bg-red-50" onClick={() => setDeleteId(f.id)}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filteredFees.length === 0 && (
                <tr>
                  <td colSpan={user?.role === 'staff' ? 9 : 8} className="px-6 py-12 text-center text-zinc-900 font-bold">No fee records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog 
        isOpen={deleteId !== null} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete}
      />
    </div>
  );
}
