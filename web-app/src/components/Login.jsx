import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { signIn } = useAuth()

  async function handleSignIn(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await signIn(email, password)

    if (error) {
      setError('Invalid credentials. Please check your email and password.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      background: '#0B1F3A',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Instrument Sans', sans-serif"
    }}>
      <div style={{
        background: '#FFFFFF',
        borderRadius: '12px',
        padding: '48px 40px',
        width: '420px',
        maxWidth: 'calc(100vw - 32px)',
        boxSizing: 'border-box'
      }}>

        {/* Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: '16px',
              fontWeight: 400,
              color: '#111827'
            }}>TechFor</span>
            <span style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: 'italic',
              fontSize: '16px',
              fontWeight: 500,
              color: '#111827'
            }}>Justice</span>
          </div>
          <span style={{
            fontFamily: "'Instrument Sans', sans-serif",
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#6B7280',
            marginTop: '4px'
          }}>
            National Litigation Review System
          </span>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: '#E5E7EB', margin: '24px 0' }} />

        {/* Heading */}
        <div style={{
          fontFamily: "'Fraunces', serif",
          fontSize: '24px',
          fontWeight: 500,
          color: '#111827'
        }}>
          Officer Sign In
        </div>

        {/* Subtext */}
        <div style={{
          fontFamily: "'Instrument Sans', sans-serif",
          fontSize: '13px',
          color: '#4B5563',
          marginTop: '6px',
          marginBottom: '28px'
        }}>
          Access restricted to authorised government personnel only.
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: '13px',
              color: '#4B5563',
              marginBottom: '6px'
            }}>
              Official Email
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="officer@dept.gov.in"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontFamily: "'Instrument Sans', sans-serif",
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                color: '#111827',
                background: '#FFFFFF'
              }}
            />
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label style={{
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: '13px',
              color: '#4B5563',
              marginBottom: '6px'
            }}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                fontFamily: "'Instrument Sans', sans-serif",
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                color: '#111827',
                background: '#FFFFFF'
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#FEE2E2',
              border: '1px solid #F09595',
              borderRadius: '6px',
              padding: '10px 14px',
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: '13px',
              color: '#991B1B',
              marginTop: '-8px'
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: loading ? '#173B6C' : '#1E3A5F',
              color: '#FFFFFF',
              fontFamily: "'Instrument Sans', sans-serif",
              fontSize: '14px',
              fontWeight: 500,
              borderRadius: '7px',
              padding: '13px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px',
              transition: 'background 0.2s',
              opacity: loading ? 0.8 : 1
            }}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* Footer note */}
        <div style={{
          fontFamily: "'Instrument Sans', sans-serif",
          fontSize: '11px',
          color: '#6B7280',
          marginTop: '20px',
          textAlign: 'center'
        }}>
          TechForJustice is a government litigation management platform.
          Unauthorised access is prohibited.
        </div>
      </div>
    </div>
  )
}
