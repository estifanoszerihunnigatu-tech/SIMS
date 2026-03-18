import { useState } from 'react'
import { submitAccountRequest, otpAPI } from '../services/api'
import { useRouter } from 'next/router'

export default function Register(){
  const router = useRouter()
  const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: Form
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [emailVerified, setEmailVerified] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'student',
    reason: '',
    phone: '',
    student_id: '',
    department: '',
    company_name: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSendOtp(e) {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Please enter a valid email address')
      return
    }
    
    setLoading(true)
    
    try {
      await otpAPI.sendOtp(email)
      setOtpSent(true)
      setStep(2)
      setSuccessMessage('OTP sent to your email! Please check your inbox.')
    } catch(err) {
      console.error('OTP send error:', err)
      if (err.response) {
        setErrorMessage(err.response.data.message || 'Failed to send OTP')
      } else {
        setErrorMessage('Cannot connect to server. Please make sure the backend is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    
    if (!otp || otp.length !== 6) {
      setErrorMessage('Please enter a valid 6-digit OTP')
      return
    }
    
    setLoading(true)
    
    try {
      await otpAPI.verifyOtp(email, otp)
      setEmailVerified(true)
      setStep(3)
      setFormData({...formData, email: email})
      setSuccessMessage('Email verified successfully! Please complete your registration.')
    } catch(err) {
      console.error('OTP verify error:', err)
      if (err.response) {
        setErrorMessage(err.response.data.message || 'Invalid OTP code')
      } else {
        setErrorMessage('Cannot connect to server.')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleResendOtp() {
    setErrorMessage('')
    setSuccessMessage('')
    setLoading(true)
    
    try {
      await otpAPI.sendOtp(email)
      setSuccessMessage('New OTP sent to your email!')
      setOtp('')
    } catch(err) {
      setErrorMessage('Failed to resend OTP')
    } finally {
      setLoading(false)
    }
  }

  function validateForm() {
    const newErrors = {}
    
    if (!formData.name || formData.name.trim() === '') {
      newErrors.name = 'Name is required'
    }

    if (!formData.reason || formData.reason.trim().length < 10) {
      newErrors.reason = 'Please provide a reason (at least 10 characters)'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e){
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setErrors({})
    
    if (!validateForm()) {
      setErrorMessage('Please fix the errors below.')
      return
    }
    
    setLoading(true)
    
    try{
      const requestData = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        reason: formData.reason,
        email_verified: emailVerified
      };
      
      // Add optional fields only if they have values
      if (formData.phone) requestData.phone = formData.phone;
      if (formData.student_id) requestData.student_id = formData.student_id;
      if (formData.department) requestData.department = formData.department;
      if (formData.company_name) requestData.company_name = formData.company_name;
      
      console.log('Submitting request:', requestData);
      
      await submitAccountRequest(requestData)
      
      setSuccessMessage('Account request submitted successfully! You will be notified once an administrator reviews your request.')
      
      setTimeout(() => {
        router.push('/')
      }, 5000)
      
    } catch(err) {
      console.error('Request submission error:', err)
      
      if (err.response) {
        if (err.response.status === 422) {
          const backendErrors = err.response.data.errors || {}
          setErrors(backendErrors)
          setErrorMessage('Please fix the errors below.')
        } else {
          setErrorMessage(err.response.data.message || 'Failed to submit request. Please try again.')
        }
      } else if (err.request) {
        setErrorMessage('Cannot connect to server. Please make sure the backend is running.')
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '600px'
      }}>
        <h1 style={{
          marginBottom: '10px', 
          textAlign: 'center',
          fontSize: '24px',
          color: '#333'
        }}>
          Student Internship Management System
        </h1>
        <h2 style={{
          marginBottom: '20px', 
          textAlign: 'center',
          fontSize: '18px',
          color: '#666',
          fontWeight: 'normal'
        }}>
          Request Account Access
        </h2>

        {/* Progress Indicator */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '30px',
          gap: '10px'
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            backgroundColor: step >= 1 ? '#28a745' : '#ddd',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>1</div>
          <div style={{width: '40px', height: '2px', backgroundColor: '#ddd', alignSelf: 'center'}}></div>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            backgroundColor: step >= 2 ? '#28a745' : '#ddd',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>2</div>
          <div style={{width: '40px', height: '2px', backgroundColor: '#ddd', alignSelf: 'center'}}></div>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            backgroundColor: step >= 3 ? '#28a745' : '#ddd',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>3</div>
        </div>

        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #c3e6cb'
          }}>
            ✓ {successMessage}
          </div>
        )}

        {errorMessage && (
          <div style={{
            backgroundColor: '#fee',
            color: '#c33',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #fcc'
          }}>
            {errorMessage}
            {Object.keys(errors).length > 0 && (
              <ul style={{marginTop: '10px', marginBottom: 0, paddingLeft: '20px'}}>
                {Object.entries(errors).map(([field, messages]) => (
                  <li key={field}>
                    <strong>{field}:</strong> {Array.isArray(messages) ? messages.join(', ') : messages}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Step 1: Email Entry */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div style={{
              backgroundColor: '#e7f3ff',
              color: '#004085',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #b8daff',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <strong>📧 Step 1: Email Verification</strong><br/>
              Enter your email address. We'll send you a verification code to confirm it's really you.
            </div>

            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
                Email Address *
              </label>
              <input 
                type="email"
                placeholder="Enter your email address" 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                disabled={loading}
                autoFocus
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: loading ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Sending OTP...' : 'Send Verification Code'}
            </button>
          </form>
        )}

        {/* Step 2: OTP Verification */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <div style={{
              backgroundColor: '#e7f3ff',
              color: '#004085',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #b8daff',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <strong>🔐 Step 2: Enter Verification Code</strong><br/>
              We sent a 6-digit code to <strong>{email}</strong>. Please check your inbox and enter the code below.
            </div>

            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
                Verification Code *
              </label>
              <input 
                type="text"
                placeholder="Enter 6-digit code" 
                value={otp} 
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '20px',
                  textAlign: 'center',
                  letterSpacing: '5px',
                  boxSizing: 'border-box'
                }}
                disabled={loading}
                maxLength={6}
                autoFocus
              />
              <div style={{color: '#666', fontSize: '12px', marginTop: '5px', textAlign: 'center'}}>
                Code expires in 10 minutes
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading || otp.length !== 6}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: loading || otp.length !== 6 ? '#ccc' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: loading || otp.length !== 6 ? 'not-allowed' : 'pointer',
                marginBottom: '10px'
              }}
            >
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>

            <button 
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: 'transparent',
                color: '#007bff',
                border: '1px solid #007bff',
                borderRadius: '4px',
                fontSize: '14px',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              Resend Code
            </button>

            <button 
              type="button"
              onClick={() => {
                setStep(1)
                setOtp('')
                setErrorMessage('')
                setSuccessMessage('')
              }}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: 'transparent',
                color: '#666',
                border: 'none',
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              ← Change Email
            </button>
          </form>
        )}

        {/* Step 3: Registration Form */}
        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <div style={{
              backgroundColor: '#e7f3ff',
              color: '#004085',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #b8daff',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <strong>ℹ️ Account Approval Process:</strong><br/>
              After email verification, submit your request. An administrator will review it and create your account with a password. You will receive your login credentials via email once approved.
            </div>

            <div style={{
              backgroundColor: '#d4edda',
              color: '#155724',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #c3e6cb',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              <strong>✓ Email Verified: {email}</strong><br/>
              Complete your request below. The administrator will set your password when approving your account.
            </div>

            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
                Full Name *
              </label>
              <input 
                type="text"
                placeholder="Enter your full name" 
                value={formData.name} 
                onChange={e => {
                  setFormData({...formData, name: e.target.value})
                  setErrors({...errors, name: ''})
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: errors.name ? '1px solid #c33' : '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                disabled={loading}
              />
              {errors.name && (
                <div style={{color: '#c33', fontSize: '12px', marginTop: '5px'}}>
                  {errors.name}
                </div>
              )}
            </div>

            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
                I am requesting access as: *
              </label>
              <select
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                disabled={loading}
              >
                <option value="student">Student</option>
                <option value="supervisor">University Supervisor</option>
                <option value="mentor">Company Mentor</option>
              </select>
            </div>

            <div style={{marginBottom: '20px'}}>
              <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
                Reason for Access * (minimum 10 characters)
              </label>
              <textarea 
                placeholder="Please explain why you need access to this system" 
                value={formData.reason} 
                onChange={e => {
                  setFormData({...formData, reason: e.target.value})
                  setErrors({...errors, reason: ''})
                }}
                rows="4"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: errors.reason ? '1px solid #c33' : '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  resize: 'vertical'
                }}
                disabled={loading}
              />
              {errors.reason && (
                <div style={{color: '#c33', fontSize: '12px', marginTop: '5px'}}>
                  {errors.reason}
                </div>
              )}
            </div>

            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <div style={{fontWeight: '600', marginBottom: '10px', fontSize: '14px'}}>
                Additional Information (Optional)
              </div>

              <div style={{marginBottom: '15px'}}>
                <label style={{display: 'block', marginBottom: '5px', fontSize: '13px'}}>
                  Phone Number
                </label>
                <input 
                  type="text"
                  placeholder="Your phone number" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                  disabled={loading}
                />
              </div>

              {formData.role === 'student' && (
                <div style={{marginBottom: '15px'}}>
                  <label style={{display: 'block', marginBottom: '5px', fontSize: '13px'}}>
                    Student ID
                  </label>
                  <input 
                    type="text"
                    placeholder="Your student ID" 
                    value={formData.student_id} 
                    onChange={e => setFormData({...formData, student_id: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                    disabled={loading}
                  />
                </div>
              )}

              {formData.role === 'supervisor' && (
                <div style={{marginBottom: '15px'}}>
                  <label style={{display: 'block', marginBottom: '5px', fontSize: '13px'}}>
                    Department
                  </label>
                  <input 
                    type="text"
                    placeholder="Your department" 
                    value={formData.department} 
                    onChange={e => setFormData({...formData, department: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                    disabled={loading}
                  />
                </div>
              )}

              {formData.role === 'mentor' && (
                <div>
                  <label style={{display: 'block', marginBottom: '5px', fontSize: '13px'}}>
                    Company Name
                  </label>
                  <input 
                    type="text"
                    placeholder="Your company name" 
                    value={formData.company_name} 
                    onChange={e => setFormData({...formData, company_name: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                    disabled={loading}
                  />
                </div>
              )}
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: loading ? '#ccc' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Submitting Request...' : 'Submit Account Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
