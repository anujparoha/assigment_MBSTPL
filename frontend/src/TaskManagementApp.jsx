import React, { useState, useEffect, useCallback } from 'react';
import { LogOut, Users, AlertCircle, Calendar, Trash2, Edit2, Plus } from 'lucide-react';
// 1. Import the structured API functions
import { authAPI, taskAPI, userAPI } from './api'; 
import AuthScreen from './AuthScreen';
import Dashboard from './DashBoard.jsx';
import TaskModal from './TaskModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import UserModal from './UserModal';
// --- CONSTANTS ---

const INITIAL_TASK_FORM = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
  assignedTo: ''
};

export const priorityColors = {
  low: 'bg-blue-50 border-blue-300 text-blue-800',
  medium: 'bg-yellow-50 border-yellow-300 text-yellow-800',
  high: 'bg-orange-50 border-orange-300 text-orange-800',
  critical: 'bg-red-50 border-red-300 text-red-800'
};

export const priorityBadges = {
  low: 'bg-blue-500',
  medium: 'bg-yellow-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500'
};

const TaskManagementApp = () => {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '' });
  const [isLogin, setIsLogin] = useState(true);
  const [taskForm, setTaskForm] = useState(INITIAL_TASK_FORM);

  // --- Data Fetching Functions (Using taskAPI and userAPI) ---

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    try {
      // 2. Use taskAPI.getAllTasks with filtering/pagination parameters
      const response = await taskAPI.getAllTasks({
        page: currentPage,
        limit: 5,
        priority: filterPriority === 'all' ? undefined : filterPriority,
        status: filterStatus === 'all' ? undefined : filterStatus,
      });

      setTasks(response.data.tasks || response.data); // Adjust based on your API response
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  }, [user, currentPage, filterPriority, filterStatus]);

  const fetchUsers = useCallback(async () => {
    if (user?.role !== 'admin') return;
    try {
      // 3. Use userAPI.getAllUsers
      const response = await userAPI.getAllUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  }, [user]);

  // --- Effect Hooks ---

  useEffect(() => {
    // 4. Using localStorage to match your api.js token logic
    const storedUser = localStorage.getItem('taskAppUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchTasks();
      if (user.role === 'admin') {
        fetchUsers();
      }
    }
  }, [user, fetchTasks, fetchUsers]);

  // --- Auth Handlers (Using authAPI) ---

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // 5. Use authAPI.login
      const response = await authAPI.login(loginData);

      const { user: loggedInUser, token } = response.data;

      // 6. Store user data and token in localStorage
      localStorage.setItem('taskAppUser', JSON.stringify(loggedInUser));
      localStorage.setItem('token', token);
      setUser(loggedInUser);
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please check your credentials.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // 7. Use authAPI.register
      await authAPI.register(registerData);
      alert('Registration successful! Please login.');
      setIsLogin(true);
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration failed. Please try again.');
    }
  };

  const handleLogout = () => {
    // 8. Clear localStorage on logout
    localStorage.removeItem('taskAppUser');
    localStorage.removeItem('token');
    setUser(null);
    setTasks([]);
    setUsers([]);
  };

  // --- Task Form Handlers (Using taskAPI) ---

  const resetTaskForm = () => {
    setTaskForm(INITIAL_TASK_FORM);
  };

  const openCreateModal = () => {
    setSelectedTask(null);
    resetTaskForm();
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setTaskForm({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      priority: task.priority,
      // Ensure assignedTo is the ID for the form
      assignedTo: task.assignedTo?._id || '' 
    });
    setShowModal(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      // 9. Use taskAPI.createTask
      await taskAPI.createTask(taskForm);
      fetchTasks(); // Re-fetch tasks to update the list
      setShowModal(false);
      resetTaskForm();
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    try {
      // 10. Use taskAPI.updateTask
      await taskAPI.updateTask(selectedTask._id, taskForm);
      fetchTasks(); // Re-fetch tasks
      setShowModal(false);
      setSelectedTask(null);
      resetTaskForm();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      // 11. Use taskAPI.deleteTask
      await taskAPI.deleteTask(taskToDelete);
      fetchTasks(); // Re-fetch tasks
      setShowDeleteConfirm(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const confirmDelete = (taskId) => {
    setTaskToDelete(taskId);
    setShowDeleteConfirm(true);
  };

  // --- Task Field Updaters (Using dedicated patch methods) ---
  
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      // 12. Use taskAPI.updateTaskStatus
      await taskAPI.updateTaskStatus(taskId, newStatus);
      // Optimistic UI update: update local state immediately
      setTasks(currentTasks =>
        currentTasks.map(t =>
          t._id === taskId ? { ...t, status: newStatus } : t
        )
      );
    } catch (error) {
      console.error('Failed to update status:', error);
      fetchTasks(); // Revert/refresh on error
    }
  };

  const handlePriorityChange = async (taskId, newPriority) => {
    try {
      // 13. Use taskAPI.updateTaskPriority
      await taskAPI.updateTaskPriority(taskId, newPriority);
      // Optimistic UI update
      setTasks(currentTasks =>
        currentTasks.map(t =>
          t._id === taskId ? { ...t, priority: newPriority } : t
        )
      );
    } catch (error) {
      console.error('Failed to update priority:', error);
      fetchTasks(); // Revert/refresh on error
    }
  };

  // --- Conditional Rendering (Assuming child components are defined elsewhere) ---

  if (!user) {
    return (
      <AuthScreen
        isLogin={isLogin}
        setIsLogin={setIsLogin}
        loginData={loginData}
        setLoginData={setLoginData}
        registerData={registerData}
        setRegisterData={setRegisterData}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Dashboard
        user={user}
        tasks={tasks}
        currentPage={currentPage}
        totalPages={totalPages}
        filterPriority={filterPriority}
        setFilterPriority={setFilterPriority}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        setCurrentPage={setCurrentPage}
        handleLogout={handleLogout}
        setShowUserModal={setShowUserModal}
        openCreateModal={openCreateModal}
        openEditModal={openEditModal}
        confirmDelete={confirmDelete}
        handleStatusChange={handleStatusChange}
        handlePriorityChange={handlePriorityChange}
      />

      <TaskModal
        showModal={showModal}
        setShowModal={setShowModal}
        selectedTask={selectedTask}
        users={users}
        userRole={user.role}
        taskForm={taskForm}
        setTaskForm={setTaskForm}
        handleCreateTask={handleCreateTask}
        handleUpdateTask={handleUpdateTask}
        resetTaskForm={resetTaskForm}
      />

      <DeleteConfirmModal
        showDeleteConfirm={showDeleteConfirm}
        setShowDeleteConfirm={setShowDeleteConfirm}
        handleDeleteTask={handleDeleteTask}
      />

      <UserModal
        showUserModal={showUserModal}
        setShowUserModal={setShowUserModal}
        users={users}
        // User management actions (deleteUser, updateUser) would be passed here
      />
    </div>
  );
};

export default TaskManagementApp;