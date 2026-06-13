// Mock API implementation to remove backend dependency
// This uses localStorage to simulate a database for a pure UI/Frontend experience.

const SEED_DATA = {
  employees: [
    {
      id: 1,
      custom_id: '1001',
      machine_id: '1',
      name: 'John Doe',
      role: 'admin',
      department: 'Management',
      shift: 'Morning Shift',
      email: 'admin@gmail.com',
      phone: '+27 123 456 789',
      salary_rate: '500',
      salary_type: 'hourly',
      status: 'active',
      joined_date: '2024-01-01',
      is_uif_registered: true,
      advance_balance: 0,
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&q=80'
    },
    {
      id: 2,
      custom_id: '1002',
      machine_id: '2',
      name: 'Jane Smith',
      role: 'employee',
      department: 'Operations',
      shift: 'Evening Shift',
      email: 'employee@gmail.com',
      phone: '+27 987 654 321',
      salary_rate: '350',
      salary_type: 'hourly',
      status: 'active',
      joined_date: '2024-02-15',
      is_uif_registered: true,
      advance_balance: 100,
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80'
    }
  ],
  settings: {
    business_name: 'BioTrack Pro Demo',
    currency: 'R',
    tax_rate: 15,
    uif_rate: 1
  },
  attendance: [],
  holidays: [
    { id: 1, holiday_name: 'New Year Day', holiday_date: '2024-01-01' },
    { id: 2, holiday_name: 'Christmas', holiday_date: '2024-12-25' }
  ],
  stats: {
    totalStaff: 2,
    presentToday: 1,
    absentToday: 1,
    lateToday: 0,
    trend: [
      { name: 'Mon', present: 2, absent: 0 },
      { name: 'Tue', present: 1, absent: 1 },
      { name: 'Wed', present: 2, absent: 0 },
      { name: 'Thu', present: 2, absent: 0 },
      { name: 'Fri', present: 1, absent: 1 },
      { name: 'Sat', present: 0, absent: 2 },
      { name: 'Sun', present: 0, absent: 2 }
    ],
    salaryCycle: {
      progress: 65,
      day: 10,
      totalDays: 15,
      estimatedPayout: 25000,
      pendingAmount: 8000
    },
    absentStaff: [
      { id: 2, name: 'Jane Smith', machine_id: '2', shift: 'Evening Shift', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&q=80' }
    ]
  }
};

// Initialize localStorage if empty
if (!localStorage.getItem('mock_db')) {
  localStorage.setItem('mock_db', JSON.stringify(SEED_DATA));
}

const getDB = () => JSON.parse(localStorage.getItem('mock_db'));
const saveDB = (db) => localStorage.setItem('mock_db', JSON.stringify(db));

const api = {
  get: async (url, config) => {
    console.log(`Mock GET: ${url}`, config);
    const db = getDB();
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));

    if (url === '/employees') return { data: db.employees };
    if (url === '/employees/next-ids') {
      const nextId = db.employees.length + 1;
      return { data: { nextCustomId: String(1000 + nextId), nextMachineId: String(nextId) } };
    }
    if (url.startsWith('/employees/')) {
      const id = parseInt(url.split('/').pop());
      const emp = db.employees.find(e => e.id === id);
      return { data: emp };
    }
    if (url === '/settings') return { data: db.settings };
    if (url === '/stats/dashboard') return { data: db.stats };
    if (url === '/attendance') return { data: db.attendance };
    if (url === '/profile') {
      const user = JSON.parse(localStorage.getItem('user'));
      return { data: user || db.employees[0] };
    }
    if (url === '/payroll') return { data: [] };

    if (url === '/attendance/holidays') return { data: db.holidays || [] };

    return { data: [] };
  },

  post: async (url, data) => {
    console.log(`Mock POST: ${url}`, data);
    const db = getDB();
    await new Promise(resolve => setTimeout(resolve, 500));

    if (url === '/login') {
      // Allow any login for demo purposes
      const user = db.employees.find(e => e.custom_id === data.userId || e.email === data.userId) || db.employees[0];
      return { 
        data: { 
          token: 'mock-jwt-token', 
          user: { ...user, role: data.role || user.role } 
        } 
      };
    }

    if (url === '/employees') {
      // Handle FormData or Object
      const newEmp = data instanceof FormData ? Object.fromEntries(data.entries()) : data;
      newEmp.id = Date.now();
      db.employees.push(newEmp);
      saveDB(db);
      return { data: newEmp };
    }

    if (url === '/attendance/manual') {
      const newLog = {
        id: Date.now(),
        employee_id: parseInt(data.employeeId),
        date: data.date,
        in_time: `${data.date}T${data.inTime}:00`,
        out_time: `${data.date}T${data.outTime}:00`,
        status: data.status,
        total_hours: '9.00' // Simple mock calc
      };
      // Find employee name
      const emp = db.employees.find(e => e.id === newLog.employee_id);
      newLog.name = emp ? emp.name : 'Unknown';
      
      db.attendance.push(newLog);
      saveDB(db);
      return { data: newLog };
    }

    if (url === '/attendance/bulk') {
      const newLogs = data.employeeIds.map(id => {
        const emp = db.employees.find(e => e.id === id);
        return {
          id: Date.now() + Math.random(),
          employee_id: id,
          name: emp ? emp.name : 'Unknown',
          date: data.date,
          in_time: `${data.date}T${data.inTime}:00`,
          out_time: `${data.date}T${data.outTime}:00`,
          status: data.status,
          total_hours: '9.00'
        };
      });
      db.attendance = [...db.attendance, ...newLogs];
      saveDB(db);
      return { data: { success: true } };
    }

    if (url === '/attendance/holidays') {
      const newHoliday = {
        id: Date.now(),
        holiday_name: data.name,
        holiday_date: data.date
      };
      if (!db.holidays) db.holidays = [];
      db.holidays.push(newHoliday);
      saveDB(db);
      return { data: newHoliday };
    }

    return { data: { success: true } };
  },

  put: async (url, data) => {
    console.log(`Mock PUT: ${url}`, data);
    const db = getDB();
    await new Promise(resolve => setTimeout(resolve, 500));

    if (url.startsWith('/employees/')) {
      const id = parseInt(url.split('/').pop());
      const index = db.employees.findIndex(e => e.id === id);
      const updateData = data instanceof FormData ? Object.fromEntries(data.entries()) : data;
      if (index !== -1) {
        db.employees[index] = { ...db.employees[index], ...updateData };
        saveDB(db);
      }
      return { data: db.employees[index] };
    }

    if (url === '/settings') {
      db.settings = { ...db.settings, ...data };
      saveDB(db);
      return { data: db.settings };
    }

    if (url === '/profile') {
      const user = JSON.parse(localStorage.getItem('user'));
      const updatedUser = { ...user, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return { data: updatedUser };
    }

    return { data: { success: true } };
  },

  delete: async (url) => {
    console.log(`Mock DELETE: ${url}`);
    const db = getDB();
    await new Promise(resolve => setTimeout(resolve, 500));

    if (url.startsWith('/employees/')) {
      const id = parseInt(url.split('/').pop());
      db.employees = db.employees.filter(e => e.id !== id);
      saveDB(db);
    }

    if (url.startsWith('/attendance/holidays/')) {
      const id = parseInt(url.split('/').pop());
      if (db.holidays) {
        db.holidays = db.holidays.filter(h => h.id !== id);
        saveDB(db);
      }
    }

    return { data: { success: true } };
  },

  // Add interceptors mock to avoid breakage
  interceptors: {
    request: { use: () => {} },
    response: { use: () => {} }
  }
};

export default api;
