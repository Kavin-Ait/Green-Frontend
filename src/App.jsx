import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "";

function App() {
  const [page, setPage] = useState("login");

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  const [taskData, setTaskData] = useState({
    title: "",
    description: ""
  });

  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================
  // REGISTER
  // =========================

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/register`,
        registerData
      );

      setMessage(
        response.data.message || "Account created successfully"
      );

      setRegisterData({
        name: "",
        email: "",
        password: ""
      });

      setTimeout(() => {
        setMessage("");
        setPage("login");
      }, 1500);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };


  // =========================
  // LOGIN
  // =========================

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        loginData
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      setUser(response.data.user);

      setLoginData({
        email: "",
        password: ""
      });

      setMessage("Login successful");

      setPage("dashboard");

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };


  // =========================
  // GET TASKS
  // =========================

  const getTasks = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setPage("login");
        return;
      }

      const response = await axios.get(
        `${API_URL}/api/tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setTasks(response.data.tasks || []);

    } catch (error) {
      if (error.response?.status === 401 ||
          error.response?.status === 403) {

        localStorage.removeItem("token");
        setUser(null);
        setPage("login");
        setMessage("Session expired. Please login again.");

      } else {
        setMessage(
          error.response?.data?.message ||
          "Unable to load tasks"
        );
      }
    }
  };


  // =========================
  // CREATE TASK
  // =========================

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!taskData.title.trim()) {
      setMessage("Please enter a task title");
      return;
    }

    setMessage("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/api/tasks`,
        taskData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message ||
        "Task created successfully"
      );

      setTaskData({
        title: "",
        description: ""
      });

      await getTasks();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Failed to create task"
      );
    } finally {
      setLoading(false);
    }
  };


  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");

    setUser(null);
    setTasks([]);
    setMessage("");

    setPage("login");
  };


  // =========================
  // LOAD TASKS
  // =========================

  useEffect(() => {
    if (page === "dashboard") {
      getTasks();
    }
  }, [page]);


  // =========================
  // LOGIN PAGE
  // =========================

  if (page === "login") {
    return (
      <div className="auth-page">

        <div className="floating-shape shape-one"></div>
        <div className="floating-shape shape-two"></div>
        <div className="floating-shape shape-three"></div>

        <div className="auth-container">

          <div className="auth-brand">
            <div className="brand-icon">
              ✓
            </div>

            <div>
              <h1>Task Flow</h1>
              <span>Smart task management System</span>
            </div>
          </div>


          <div className="auth-card">

            <div className="auth-card-header">
              <p className="eyebrow">
                WELCOME BACK
              </p>

              <h2>
                Sign in to your workspace
              </h2>

              <p>
                Manage your tasks, stay organized,
                and get more done.
              </p>
            </div>


            {message && (
              <div className="message-box">
                {message}
              </div>
            )}


            <form onSubmit={handleLogin}>

              <div className="input-group">

                <label>Email address</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={loginData.email}
                  onChange={(e) =>
                    setLoginData({
                      ...loginData,
                      email: e.target.value
                    })
                  }
                  required
                />

              </div>


              <div className="input-group">

                <label>Password</label>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={loginData.password}
                  onChange={(e) =>
                    setLoginData({
                      ...loginData,
                      password: e.target.value
                    })
                  }
                  required
                />

              </div>


              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>


            <div className="auth-footer">

              <span>
                Don't have an account?
              </span>

              <button
                className="link-button"
                onClick={() => {
                  setMessage("");
                  setPage("register");
                }}
              >
                Create account
              </button>

            </div>

          </div>


          <div className="security-note">
            🔒 Your data is securely protected
          </div>

        </div>

      </div>
    );
  }


  // =========================
  // REGISTER PAGE
  // =========================

  if (page === "register") {
    return (
      <div className="auth-page">

        <div className="floating-shape shape-one"></div>
        <div className="floating-shape shape-two"></div>
        <div className="floating-shape shape-three"></div>

        <div className="auth-container">

          <div className="auth-brand">

            <div className="brand-icon">
              ✓
            </div>

            <div>
              <h1>TaskFlow</h1>
              <span>Smart task management</span>
            </div>

          </div>


          <div className="auth-card register-card">

            <div className="auth-card-header">

              <p className="eyebrow">
                GET STARTED
              </p>

              <h2>
                Create your account
              </h2>

              <p>
                Join TaskFlow and organize your
                work in one place.
              </p>

            </div>


            {message && (
              <div className="message-box">
                {message}
              </div>
            )}


            <form onSubmit={handleRegister}>

              <div className="input-group">

                <label>Full name</label>

                <input
                  type="text"
                  placeholder="Your full name"
                  value={registerData.name}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      name: e.target.value
                    })
                  }
                  required
                />

              </div>


              <div className="input-group">

                <label>Email address</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={registerData.email}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      email: e.target.value
                    })
                  }
                  required
                />

              </div>


              <div className="input-group">

                <label>Password</label>

                <input
                  type="password"
                  placeholder="Create a strong password"
                  value={registerData.password}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      password: e.target.value
                    })
                  }
                  required
                />

              </div>


              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Creating account..."
                  : "Create Account"}
              </button>

            </form>


            <div className="auth-footer">

              <span>
                Already have an account?
              </span>

              <button
                className="link-button"
                onClick={() => {
                  setMessage("");
                  setPage("login");
                }}
              >
                Sign in
              </button>

            </div>

          </div>

        </div>

      </div>
    );
  }


  // =========================
  // DASHBOARD
  // =========================

  return (
    <div className="dashboard-page">

      <header className="topbar">

        <div className="dashboard-brand">

          <div className="brand-icon small">
            ✓
          </div>

          <div>
            <h2>TaskFlow</h2>
            <span>Workspace</span>
          </div>

        </div>


        <div className="topbar-user">

          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <div className="user-info">

            <strong>
              {user?.name}
            </strong>

            <span>
              {user?.email}
            </span>

          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>


      <main className="dashboard-content">

        <section className="welcome-section">

          <div>

            <p className="eyebrow">
              YOUR WORKSPACE
            </p>

            <h1>
              Good to see you,{" "}
              <span>{user?.name}</span> 👋
            </h1>

            <p>
              Keep your work organized and
              stay focused on what matters.
            </p>

          </div>

        </section>


        <section className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon purple">
              ✓
            </div>

            <div>
              <span>Total Tasks</span>
              <strong>{tasks.length}</strong>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon blue">
              +
            </div>

            <div>
              <span>Workspace</span>
              <strong>Active</strong>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon green">
              ⚡
            </div>

            <div>
              <span>Status</span>
              <strong>Online</strong>
            </div>

          </div>

        </section>


        {message && (
          <div className="dashboard-message">
            {message}
          </div>
        )}


        <section className="dashboard-grid">


          <div className="create-task-card">

            <div className="section-heading">

              <div>
                <p className="eyebrow">
                  NEW TASK
                </p>

                <h2>
                  Create a task
                </h2>
              </div>

              <div className="heading-icon">
                +
              </div>

            </div>


            <form onSubmit={handleCreateTask}>

              <div className="input-group">

                <label>
                  Task title
                </label>

                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={taskData.title}
                  onChange={(e) =>
                    setTaskData({
                      ...taskData,
                      title: e.target.value
                    })
                  }
                />

              </div>


              <div className="input-group">

                <label>
                  Description
                </label>

                <textarea
                  placeholder="Add some details..."
                  value={taskData.description}
                  onChange={(e) =>
                    setTaskData({
                      ...taskData,
                      description: e.target.value
                    })
                  }
                />

              </div>


              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Creating..."
                  : "+ Add Task"}
              </button>

            </form>

          </div>


          <div className="tasks-card">

            <div className="section-heading">

              <div>
                <p className="eyebrow">
                  TASKS
                </p>

                <h2>
                  My tasks
                </h2>
              </div>

              <button
                className="refresh-button"
                onClick={getTasks}
              >
                ↻
              </button>

            </div>


            <div className="task-list">

              {tasks.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">
                    ✓
                  </div>

                  <h3>
                    No tasks yet
                  </h3>

                  <p>
                    Create your first task
                    and start getting things done.
                  </p>

                </div>

              ) : (

                tasks.map((task) => (

                  <div
                    className="task-item"
                    key={task.id}
                  >

                    <div className="task-check">
                      ✓
                    </div>

                    <div className="task-details">

                      <h3>
                        {task.title}
                      </h3>

                      <p>
                        {task.description ||
                          "No description provided"}
                      </p>

                      <small>
                        Created{" "}
                        {new Date(
                          task.created_at
                        ).toLocaleString()}
                      </small>

                    </div>

                  </div>

                ))

              )}

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;