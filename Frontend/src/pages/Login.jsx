import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail } from 'lucide-react'
import api from '../api/axios';
import AuthLayout from '../components/auth/AuthLayout'
import AuthCard from '../components/auth/AuthCard'
import PasswordInput from '../components/auth/PasswordInput'
import { FloatingInput } from '../components/ui/Input'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'

const Login = () => {
    const [form, setForm] = useState({
        email : "",
        password: ""
    })

    const[error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigation = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try {
            const res = await api.post("/auth/login", form)
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data));
            navigation("/dashboard");
        } catch (err) {
            console.log("ACTUAL ERROR:", err);
            setError(err.response?.data?.message || "invalid credentials");
            setSubmitting(false)
        }
    }
  return (
    <AuthLayout>
      <AuthCard
        title="Login"
        subtitle="Welcome back. Enter your details to continue."
        footer={
          <>
            New here?{" "}
            <Link
              to="/register"
              className="focus-ring rounded font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && <Alert>{error}</Alert>}
          <FloatingInput
            id="login-email"
            label="Email"
            icon={Mail}
            type="email"
            placeholder="Email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <PasswordInput
            id="login-password"
            label="Password"
            placeholder="Password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <Button type="submit" size="lg" loading={submitting} className="mt-1.5 w-full">
            Login
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}

export default Login
