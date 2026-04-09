import React, { useState, useEffect } from "react";
import axios from "axios";
import "@/App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Welcome/Landing Page Component
const WelcomePage = ({ onContinue }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="text-center text-white max-w-4xl">
        <div className="mb-12 animate-fade-in">
          <h1 className="text-6xl md:text-8xl font-bold mb-6" data-testid="app-title">
            The Taskers
          </h1>
          <p className="text-2xl md:text-3xl opacity-90 mb-4">AI-Powered Time Management</p>
          <div className="text-xl opacity-75 mb-8">
            by <span className="font-semibold text-2xl">AMST</span>
          </div>
        </div>
        
        <div className="space-y-6 mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h2 className="text-2xl font-semibold mb-4">Welcome to Your Productivity Partner</h2>
            <p className="text-lg opacity-90">
              Optimize your day, manage tasks intelligently, and achieve more with AI-driven insights
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold mb-1">Smart Scheduling</h3>
              <p className="text-sm opacity-90">AI optimizes your daily schedule</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl mb-2">✨</div>
              <h3 className="font-semibold mb-1">Task Management</h3>
              <p className="text-sm opacity-90">Organize and prioritize effortlessly</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl mb-2">💬</div>
              <h3 className="font-semibold mb-1">AI Assistant</h3>
              <p className="text-sm opacity-90">Chat with Amilia for insights</p>
            </div>
          </div>
        </div>

        <button
          onClick={onContinue}
          className="px-12 py-4 bg-white text-indigo-600 rounded-full text-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-2xl"
          data-testid="welcome-continue-button"
        >
          Get Started →
        </button>
        
        <p className="mt-8 text-sm opacity-75">
          Join thousands of users who are mastering their time
        </p>
      </div>
    </div>
  );
};

// Set axios default headers and credentials
axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.withCredentials = true;
  return config;
});

// Auth Pages
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/login' : '/register';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await axios.post(`${API}${endpoint}`, payload);
      
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onLogin(response.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/dashboard';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2">The Taskers</h1>
          <p className="text-gray-600">AI Time Management Assistant</p>
          <p className="text-xs text-gray-500 mt-1">by AMST</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your name"
                data-testid="auth-name-input"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter your email"
              data-testid="auth-email-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter your password"
                data-testid="auth-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                data-testid="password-toggle-button"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm" data-testid="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
            data-testid="auth-submit-button"
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="mt-4 w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-700"
            data-testid="google-login-button"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Login with Gmail
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-600 hover:text-indigo-700 text-sm"
            data-testid="auth-toggle-button"
          >
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [tasks, setTasks] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(user.dark_mode || false);
  const [chatHistory, setChatHistory] = useState([]);
  const [profileData, setProfileData] = useState({
    name: user.name,
    picture: user.picture || ''
  });
  const [editingProfile, setEditingProfile] = useState(false);

  // Task Form State
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    estimated_duration: 30,
    priority: 'medium',
    deadline: '',
    category: ''
  });

  // Routine Form State
  const [showRoutineForm, setShowRoutineForm] = useState(false);
  const [routineForm, setRoutineForm] = useState({
    day_of_week: 'monday',
    wake_time: '07:00',
    sleep_time: '23:00',
    work_start: '09:00',
    work_end: '17:00',
    commute_duration: 30,
    fixed_blocks: []
  });

  // Chat State
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Apply dark mode
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchData = async () => {
    try {
      const [tasksRes, scheduleRes, routinesRes] = await Promise.all([
        axios.get(`${API}/tasks`, { withCredentials: true }),
        axios.get(`${API}/schedule`, { withCredentials: true }),
        axios.get(`${API}/routine`, { withCredentials: true })
      ]);
      
      setTasks(tasksRes.data);
      setSchedule(scheduleRes.data);
      setRoutines(routinesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/chat/history`, { withCredentials: true });
      setChatHistory(response.data);
    } catch (err) {
      console.error('Error fetching chat history:', err);
    }
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    try {
      await axios.put(`${API}/profile`, {
        dark_mode: newDarkMode
      }, { withCredentials: true });
    } catch (err) {
      console.error('Error saving dark mode preference:', err);
    }
  };

  const updateProfile = async () => {
    setLoading(true);
    try {
      await axios.put(`${API}/profile`, {
        name: profileData.name,
        picture: profileData.picture
      }, { withCredentials: true });
      
      setEditingProfile(false);
      alert('Profile updated successfully!');
      
      // Update local user data
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      storedUser.name = profileData.name;
      storedUser.picture = profileData.picture;
      localStorage.setItem('user', JSON.stringify(storedUser));
    } catch (err) {
      alert('Error updating profile: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/tasks`, taskForm);
      setShowTaskForm(false);
      setTaskForm({
        title: '',
        description: '',
        estimated_duration: 30,
        priority: 'medium',
        deadline: '',
        category: ''
      });
      fetchData();
    } catch (err) {
      alert('Error creating task: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API}/tasks/${taskId}`);
      fetchData();
    } catch (err) {
      alert('Error deleting task');
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.put(`${API}/tasks/${taskId}`, { status: newStatus });
      fetchData();
    } catch (err) {
      alert('Error updating task');
    }
  };

  const createRoutine = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/routine`, routineForm);
      setShowRoutineForm(false);
      fetchData();
    } catch (err) {
      alert('Error creating routine: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const generateSchedule = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/schedule/generate`);
      setSchedule(res.data);
      alert('Schedule generated successfully!');
      fetchData();
    } catch (err) {
      alert('Error generating schedule: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const sendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatMessages([...chatMessages, { role: 'user', content: userMessage }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await axios.post(`${API}/chat`, { message: userMessage });
      setChatMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
      
      if (res.data.schedule_updated) {
        fetchData();
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const scheduledTasks = tasks.filter(t => t.status === 'scheduled');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-indigo-600">The Taskers</h1>
              <p className="text-sm text-gray-600">Welcome back, {user.name}</p>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
              data-testid="logout-button"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {['overview', 'tasks', 'schedule', 'routine', 'chat', 'profile'].map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  if (tab === 'profile') fetchChatHistory();
                }}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                  activeTab === tab
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                data-testid={`tab-${tab}`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6" data-testid="overview-tab">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-500">Pending Tasks</h3>
                <p className="text-3xl font-bold text-indigo-600 mt-2" data-testid="pending-tasks-count">{pendingTasks.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-500">Scheduled Tasks</h3>
                <p className="text-3xl font-bold text-green-600 mt-2" data-testid="scheduled-tasks-count">{scheduledTasks.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-500">Completed Tasks</h3>
                <p className="text-3xl font-bold text-gray-600 mt-2" data-testid="completed-tasks-count">{completedTasks.length}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => {setActiveTab('tasks'); setShowTaskForm(true);}}
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-colors text-left"
                  data-testid="quick-add-task"
                >
                  <h3 className="font-semibold text-gray-900">Add New Task</h3>
                  <p className="text-sm text-gray-500 mt-1">Create a task and let AI schedule it</p>
                </button>
                <button
                  onClick={generateSchedule}
                  disabled={loading || pendingTasks.length === 0 || routines.length === 0}
                  className="p-4 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="generate-schedule-button"
                >
                  <h3 className="font-semibold">Generate Schedule</h3>
                  <p className="text-sm text-indigo-100 mt-1">AI will optimize your day</p>
                </button>
              </div>
              {routines.length === 0 && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    ⚠️ Please set up your weekly routine first to enable schedule generation.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Today's Schedule</h2>
              {schedule.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No schedule generated yet. Add tasks and generate a schedule!</p>
              ) : (
                <div className="space-y-3">
                  {schedule.slice(0, 5).map((block, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{block.task_title || 'Activity'}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(block.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                          {new Date(block.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        block.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {block.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="space-y-6" data-testid="tasks-tab">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Tasks</h2>
              <button
                onClick={() => setShowTaskForm(!showTaskForm)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium"
                data-testid="add-task-button"
              >
                {showTaskForm ? 'Cancel' : 'Add Task'}
              </button>
            </div>

            {showTaskForm && (
              <div className="bg-white rounded-lg shadow p-6" data-testid="task-form">
                <h3 className="text-lg font-semibold mb-4">Create New Task</h3>
                <form onSubmit={createTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="Task title"
                      data-testid="task-title-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      rows="3"
                      placeholder="Task description"
                      data-testid="task-description-input"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min) *</label>
                      <input
                        type="number"
                        required
                        min="15"
                        value={taskForm.estimated_duration}
                        onChange={(e) => setTaskForm({...taskForm, estimated_duration: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="task-duration-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                      <select
                        value={taskForm.priority}
                        onChange={(e) => setTaskForm({...taskForm, priority: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="task-priority-select"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                      <input
                        type="datetime-local"
                        value={taskForm.deadline}
                        onChange={(e) => setTaskForm({...taskForm, deadline: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="task-deadline-input"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50"
                    data-testid="task-submit-button"
                  >
                    {loading ? 'Creating...' : 'Create Task'}
                  </button>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow">
              {tasks.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-500">No tasks yet. Create your first task to get started!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {tasks.map(task => (
                    <div key={task.id} className="p-4 hover:bg-gray-50" data-testid={`task-item-${task.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{task.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              task.priority === 'high' ? 'bg-red-100 text-red-800' :
                              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {task.priority}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              task.status === 'completed' ? 'bg-green-100 text-green-800' :
                              task.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                              task.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                              'bg-orange-100 text-orange-800'
                            }`}>
                              {task.status}
                            </span>
                          </div>
                          {task.description && (
                            <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>⏱️ {task.estimated_duration} min</span>
                            {task.deadline && (
                              <span>📅 {new Date(task.deadline).toLocaleString()}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          {task.status === 'pending' && (
                            <button
                              onClick={() => updateTaskStatus(task.id, 'completed')}
                              className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded"
                              data-testid={`complete-task-${task.id}`}
                            >
                              Complete
                            </button>
                          )}
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded"
                            data-testid={`delete-task-${task.id}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-6" data-testid="schedule-tab">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Your Schedule</h2>
              <button
                onClick={generateSchedule}
                disabled={loading || pendingTasks.length === 0 || routines.length === 0}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50"
                data-testid="regenerate-schedule-button"
              >
                {loading ? 'Generating...' : 'Regenerate Schedule'}
              </button>
            </div>

            <div className="bg-white rounded-lg shadow">
              {schedule.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-500 mb-4">No schedule generated yet.</p>
                  <p className="text-sm text-gray-400">Add tasks and set up your routine, then click "Generate Schedule"</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {schedule.map((block, idx) => (
                    <div key={idx} className="p-4 hover:bg-gray-50" data-testid={`schedule-block-${idx}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{block.task_title || 'Activity'}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(block.start_time).toLocaleDateString('en-US', {weekday: 'long', month: 'short', day: 'numeric'})}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(block.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                            {new Date(block.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          block.status === 'completed' ? 'bg-green-100 text-green-800' :
                          block.status === 'skipped' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {block.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Routine Tab */}
        {activeTab === 'routine' && (
          <div className="space-y-6" data-testid="routine-tab">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Weekly Routine</h2>
              <button
                onClick={() => setShowRoutineForm(!showRoutineForm)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium"
                data-testid="add-routine-button"
              >
                {showRoutineForm ? 'Cancel' : 'Add Day Routine'}
              </button>
            </div>

            {showRoutineForm && (
              <div className="bg-white rounded-lg shadow p-6" data-testid="routine-form">
                <h3 className="text-lg font-semibold mb-4">Set Up Daily Routine</h3>
                <form onSubmit={createRoutine} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Day of Week</label>
                    <select
                      value={routineForm.day_of_week}
                      onChange={(e) => setRoutineForm({...routineForm, day_of_week: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      data-testid="routine-day-select"
                    >
                      {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                        <option key={day} value={day}>{day.charAt(0).toUpperCase() + day.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Wake Time</label>
                      <input
                        type="time"
                        required
                        value={routineForm.wake_time}
                        onChange={(e) => setRoutineForm({...routineForm, wake_time: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="routine-wake-time"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sleep Time</label>
                      <input
                        type="time"
                        required
                        value={routineForm.sleep_time}
                        onChange={(e) => setRoutineForm({...routineForm, sleep_time: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="routine-sleep-time"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Work Start (optional)</label>
                      <input
                        type="time"
                        value={routineForm.work_start}
                        onChange={(e) => setRoutineForm({...routineForm, work_start: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="routine-work-start"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Work End (optional)</label>
                      <input
                        type="time"
                        value={routineForm.work_end}
                        onChange={(e) => setRoutineForm({...routineForm, work_end: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        data-testid="routine-work-end"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50"
                    data-testid="routine-submit-button"
                  >
                    {loading ? 'Saving...' : 'Save Routine'}
                  </button>
                </form>
              </div>
            )}

            <div className="bg-white rounded-lg shadow">
              {routines.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-500">No routine set up yet. Add your daily schedule to get started!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {routines.map(routine => (
                    <div key={routine.id} className="p-4" data-testid={`routine-item-${routine.day_of_week}`}>
                      <h3 className="font-semibold text-gray-900 capitalize mb-2">{routine.day_of_week}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="text-gray-500">Wake:</span> {routine.wake_time}
                        </div>
                        <div>
                          <span className="text-gray-500">Sleep:</span> {routine.sleep_time}
                        </div>
                        {routine.work_start && (
                          <div>
                            <span className="text-gray-500">Work:</span> {routine.work_start} - {routine.work_end}
                          </div>
                        )}
                        {routine.commute_duration > 0 && (
                          <div>
                            <span className="text-gray-500">Commute:</span> {routine.commute_duration} min
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-lg shadow h-[600px] flex flex-col" data-testid="chat-tab">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Chat with Amilia AI</h2>
              <p className="text-sm text-gray-500">Ask me anything about your schedule and tasks</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
              {chatMessages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">Start a conversation with Amilia!</p>
                  <div className="text-sm text-gray-400 space-y-2">
                    <p>Try asking:</p>
                    <p>• "What's on my schedule today?"</p>
                    <p>• "Help me prioritize my tasks"</p>
                    <p>• "When should I work on my high priority tasks?"</p>
                  </div>
                </div>
              ) : (
                chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`chat-message-${idx}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg px-4 py-2">
                    <p className="text-sm text-gray-600">Amilia is thinking...</p>
                  </div>
                </div>
              )}
            </div>
            
            <form onSubmit={sendChatMessage} className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  disabled={chatLoading}
                  data-testid="chat-input"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50"
                  data-testid="chat-send-button"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6" data-testid="profile-tab">
            <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
            
            {/* Profile Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
              
              <div className="space-y-4">
                {user.picture && (
                  <div className="flex items-center gap-4">
                    <img 
                      src={user.picture} 
                      alt="Profile" 
                      className="w-20 h-20 rounded-full"
                    />
                    <div>
                      <p className="text-sm text-gray-600">Profile Picture</p>
                      <p className="text-xs text-gray-400">From Google Account</p>
                    </div>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  {editingProfile ? (
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      data-testid="profile-name-input"
                    />
                  ) : (
                    <p className="text-gray-900">{user.name}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <p className="text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                </div>
                
                {editingProfile ? (
                  <div className="flex gap-2">
                    <button
                      onClick={updateProfile}
                      disabled={loading}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50"
                      data-testid="save-profile-button"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingProfile(false);
                        setProfileData({ name: user.name, picture: user.picture || '' });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setEditingProfile(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                    data-testid="edit-profile-button"
                  >
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Appearance</h3>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Dark Mode</p>
                  <p className="text-sm text-gray-600">Switch between light and dark theme</p>
                </div>
                
                <button
                  onClick={toggleDarkMode}
                  className={`relative inline-flex items-center h-8 w-14 rounded-full transition-colors ${
                    darkMode ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                  data-testid="dark-mode-toggle"
                >
                  <span
                    className={`inline-block w-6 h-6 transform rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                  <span className="sr-only">Toggle dark mode</span>
                </button>
              </div>
              
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Light
                </div>
                <span>|</span>
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  Dark
                </div>
              </div>
            </div>

            {/* Chat History */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Chat History with Amilia</h3>
              
              {chatHistory.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No chat history yet. Start a conversation in the Chat tab!</p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {chatHistory.map((msg, idx) => (
                    <div
                      key={msg.id || idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      data-testid={`history-message-${idx}`}
                    >
                      <div className={`max-w-[80%] rounded-lg px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-indigo-100 text-indigo-900'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm mb-1">{msg.message}</p>
                        <p className="text-xs opacity-60">
                          {new Date(msg.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Account Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4 text-red-600">Danger Zone</h3>
              
              <button
                onClick={onLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                data-testid="logout-profile-button"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// Auth Callback Component for Google OAuth
const AuthCallback = ({ onAuthComplete }) => {
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    const processAuth = async () => {
      // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
      const hash = window.location.hash;
      const params = new URLSearchParams(hash.substring(1));
      const sessionId = params.get('session_id');

      if (sessionId) {
        try {
          const response = await axios.post(`${API}/auth/google/session`, {
            session_id: sessionId
          }, {
            withCredentials: true
          });

          localStorage.setItem('user', JSON.stringify(response.data.user));
          onAuthComplete(response.data.user);
          
          // Clean URL
          window.history.replaceState({}, document.title, '/dashboard');
        } catch (error) {
          console.error('Auth error:', error);
          window.location.href = '/';
        }
      } else {
        setProcessing(false);
      }
    };

    processAuth();
  }, [onAuthComplete]);

  if (processing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Completing authentication...</p>
        </div>
      </div>
    );
  }

  return null;
};

// Main App Component
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    // Check if returning from OAuth (has session_id in hash)
    if (window.location.hash?.includes('session_id=')) {
      setLoading(false);
      return; // Let AuthCallback handle it
    }

    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      const hasVisited = localStorage.getItem('hasVisited');

      // Show welcome page for first-time visitors
      if (!token && !storedUser && !hasVisited) {
        setShowWelcome(true);
        setLoading(false);
        return;
      }

      if (token && storedUser) {
        try {
          const response = await axios.get(`${API}/me`, {
            withCredentials: true
          });
          setUser(response.data);
        } catch (err) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleWelcomeContinue = () => {
    localStorage.setItem('hasVisited', 'true');
    setShowWelcome(false);
  };

  // Handle OAuth callback
  if (window.location.hash?.includes('session_id=')) {
    return <AuthCallback onAuthComplete={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show welcome page for first-time visitors
  if (showWelcome && !user) {
    return <WelcomePage onContinue={handleWelcomeContinue} />;
  }

  return user ? (
    <Dashboard user={user} onLogout={handleLogout} />
  ) : (
    <AuthPage onLogin={handleLogin} />
  );
}

export default App;
