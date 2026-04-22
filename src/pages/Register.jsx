import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { registerStudent } from "../services/api";

const COURSES = [
  "B.Tech CSE","B.Tech IT","B.Tech ECE","B.Tech ME",
  "BCA","MCA","MBA","B.Sc CS","M.Tech","Other",
];

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", course: "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 2) e.name = "Name must be at least 2 characters.";
    if (!/^\S+@\S+\.\S+$/.test(form.email))        e.email = "Enter a valid email address.";
    if (form.password.length < 6)                   e.password = "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword)     e.confirmPassword = "Passwords do not match.";
    if (!form.course)                               e.course = "Please select a course.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await registerStudent({
        name: form.name,
        email: form.email,
        password: form.password,
        course: form.course,
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("student", JSON.stringify(data.student));
      toast.success(data.message);
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>🎓 Create Account</h2>
          <p>Join the student portal today</p>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Full Name</label>
            <input
              name="name" type="text" placeholder="John Doe"
              value={form.name} onChange={handleChange}
              className={errors.name ? "input-error" : ""}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              name="email" type="email" placeholder="john@example.com"
              value={form.email} onChange={handleChange}
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <input
                name="password" type={showPass ? "text" : "password"}
                placeholder="Min 6 characters"
                value={form.password} onChange={handleChange}
                className={errors.password ? "input-error" : ""}
              />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.password && <span className="error-msg">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="input-wrap">
              <input
                name="confirmPassword" type={showConfirm ? "text" : "password"}
                placeholder="Repeat your password"
                value={form.confirmPassword} onChange={handleChange}
                className={errors.confirmPassword ? "input-error" : ""}
              />
              <button type="button" className="toggle-pass" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}
          </div>

          <div className="form-group">
            <label>Course</label>
            <select
              name="course" value={form.course} onChange={handleChange}
              className={errors.course ? "input-error" : ""}
            >
              <option value="">-- Select Course --</option>
              {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.course && <span className="error-msg">{errors.course}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
