import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User } from 'lucide-react'
import api from '../api/axios';
import AuthLayout from '../components/auth/AuthLayout'
import AuthCard from '../components/auth/AuthCard'
import PasswordInput from '../components/auth/PasswordInput'
import { FloatingInput } from '../components/ui/Input'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'

const Register = () => {
    const[form, setForm] = useState({
        fullName : "",
        email : "",
        password : ""
    })

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async(e) =>{
        e.preventDefault()
        setError("")
        setSubmitting(true)

        try{
            const res = await api.post("/auth/register", form)
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data));
            navigate("/dashboard");
        }catch(err){
            setError(err.response?.data?.message || "Registration Failed")
            setSubmitting(false)
        }
    }

  return (
    <AuthLayout>
      <AuthCard
        title="Create Account"
        subtitle="Set up your account and start tracking issues."
        footer={
          <>
            Already have an account?{" "}
            <Link
              to="/login"
              className="focus-ring rounded font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Login
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && <Alert>{error}</Alert>}
          <FloatingInput
            id="register-name"
            label="Full name"
            icon={User}
            type="text"
            placeholder="Full Name"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
          />
          <FloatingInput
            id="register-email"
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
            id="register-password"
            label="Password"
            placeholder="Password (min 6 chars)"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
          />
          <Button type="submit" size="lg" loading={submitting} className="mt-1.5 w-full">
            Register
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}

export default Register
