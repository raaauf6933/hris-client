import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff } from 'lucide-react'
import { login } from '../../data/auth'

export default function LoginView() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username.trim() || !password.trim()) {
      setError('Please enter your username and password.')
      return
    }

    setLoading(true)
    // Simulate network delay
    setTimeout(() => {
      const session = login(username.trim(), password)
      setLoading(false)
      if (session) {
        navigate('/', { replace: true })
      } else {
        setError('Invalid username or password. Please try again.')
      }
    }, 600)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5] p-4">
      <div className="w-full max-w-[368px]">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#1677ff] mb-4">
            <Shield size={24} className="text-white" />
          </div>
          <h1 className="text-[22px] font-semibold text-[#262626] tracking-tight">HRIS</h1>
          <p className="text-[13px] text-[#8c8c8c] mt-1">Human Resource Information System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-lg p-8" style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03), 0 1px 6px -1px rgba(0,0,0,0.02), 0 2px 4px 0 rgba(0,0,0,0.02)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-[13px] text-[#262626] mb-1.5">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                autoFocus
                className="w-full px-3 py-1.5 rounded-md border border-[#d9d9d9] text-sm text-[#262626] placeholder-[#bfbfbf] outline-none transition-all duration-200 hover:border-[#4096ff] focus:border-[#1677ff] focus:shadow-[0_0_0_2px_rgba(22,119,255,0.1)]"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-[13px] text-[#262626] mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-1.5 pr-9 rounded-md border border-[#d9d9d9] text-sm text-[#262626] placeholder-[#bfbfbf] outline-none transition-all duration-200 hover:border-[#4096ff] focus:border-[#1677ff] focus:shadow-[0_0_0_2px_rgba(22,119,255,0.1)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#bfbfbf] hover:text-[#595959] p-0.5"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-[13px] text-[#ff4d4f] bg-[#fff2f0] border border-[#ffccc7] rounded-md px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-9 bg-[#1677ff] hover:bg-[#4096ff] text-white text-sm rounded-md font-normal transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-4 border-t border-[#f0f0f0]">
            <p className="text-[11px] text-[#bfbfbf] uppercase tracking-wide mb-2">Demo Accounts</p>
            <div className="space-y-1 text-[12px] text-[#8c8c8c]">
              <p><b className="text-[#595959]">admin</b> / admin123 <span className="text-[#bfbfbf]">— Full access</span></p>
              <p><b className="text-[#595959]">hr.director</b> / hr123 <span className="text-[#bfbfbf]">— HR access</span></p>
              <p><b className="text-[#595959]">eng.manager</b> / manager123 <span className="text-[#bfbfbf]">— Manager</span></p>
              <p><b className="text-[#595959]">john.doe</b> / employee123 <span className="text-[#bfbfbf]">— Employee</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
