import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getProfile, updatePassword, updateCourse } from "../services/api";
import Navbar from "../components/Navbar";

const COURSES = [
  "B.Tech CSE","B.Tech IT","B.Tech ECE","B.Tech ME",
  "BCA","MCA","MBA","B.Sc CS","M.Tech","Other",
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passForm, setPassForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [courseForm, setCourseForm] = useState({ course: "" });
  const [passLoading, setPassLoading] = useState(false);
  const [courseLoading, setCourseLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await getProfile();
      setStudent(data.student);
      setCourseForm({ course: data.student.course });
    } catch {
      toast.error("Failed to load profile.");
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = passForm;
    if (!oldPassword || !newPassword || !confirmPassword) return toast.error("All password fields are required.");
    if (newPassword.length < 6) return toast.error("New password must be at least 6 characters.");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match.");

    setPassLoading(true);
    try {
      const { data } = await updatePassword(passForm);
      toast.success(data.message);
      setPassForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Password update failed.");
    } finally {
      setPassLoading(false);
    }
  };

  const handleCourseUpdate = async (e) => {
    e.preventDefault();
    if (!courseForm.course) return toast.error("Please select a course.");
    if (courseForm.course === student.course) return toast.info("You are already enrolled in this course.");

    setCourseLoading(true);
    try {
      const { data } = await updateCourse(courseForm);
      toast.success(data.message);
      setStudent(data.student);
    } catch (err) {
      toast.error(err.response?.data?.message || "Course update failed.");
    } finally {
      setCourseLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        {/* Profile Card */}
        <div className="dashboard-card profile-card">
          <div className="profile-avatar">
            {student?.name?.charAt(0).toUpperCase()}
          </div>
          <h2>{student?.name}</h2>
          <div className="profile-details">
            <div className="detail-item">
              <span className="detail-label">📧 Email</span>
              <span className="detail-value">{student?.email}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">📚 Course</span>
              <span className="detail-value course-badge">{student?.course}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">📅 Joined</span>
              <span className="detail-value">
                {new Date(student?.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric", month: "long", day: "numeric",
                })}
              </span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-logout btn-full">
            🚪 Logout
          </button>
        </div>

        {/* Right Panel */}
        <div className="dashboard-right">
          {/* Update Password */}
          <div className="dashboard-card">
            <h3>🔒 Update Password</h3>
            <form onSubmit={handlePasswordUpdate}>
              <div className="form-group">
                <label>Current Password</label>
                <div className="input-wrap">
                  <input
                    type={showOld ? "text" : "password"}
                    placeholder="Enter current password"
                    value={passForm.oldPassword}
                    onChange={(e) => setPassForm({ ...passForm, oldPassword: e.target.value })}
                  />
                  <button type="button" className="toggle-pass" onClick={() => setShowOld(!showOld)}>
                    {showOld ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>New Password</label>
                <div className="input-wrap">
                  <input
                    type={showNew ? "text" : "password"}
                    placeholder="Min 6 characters"
                    value={passForm.newPassword}
                    onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                  />
                  <button type="button" className="toggle-pass" onClick={() => setShowNew(!showNew)}>
                    {showNew ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password" placeholder="Repeat new password"
                  value={passForm.confirmPassword}
                  onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={passLoading}>
                {passLoading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>

          {/* Update Course */}
          <div className="dashboard-card">
            <h3>📚 Change Course</h3>
            <p className="current-info">Current: <strong>{student?.course}</strong></p>
            <form onSubmit={handleCourseUpdate}>
              <div className="form-group">
                <label>Select New Course</label>
                <select
                  value={courseForm.course}
                  onChange={(e) => setCourseForm({ course: e.target.value })}
                >
                  <option value="">-- Select Course --</option>
                  {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-secondary" disabled={courseLoading}>
                {courseLoading ? "Updating..." : "Update Course"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
