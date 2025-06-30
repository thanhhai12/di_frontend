import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile } from '../../../action/UserProfile';
import GoogleAuthCode from '../../../components/GoogleLogin';

function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSuccessfulLogin = (response) => {
    localStorage.setItem('userToken', response.token);
    dispatch(setUserProfile(response.user))
    if (response.user.role == "Guest") {
      navigate('/lack-permissions');
    } else {
      navigate('/project-list');
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/auth/login/`
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      if (response.ok) {
        const data = await response.json();
        onSuccessfulLogin(data)
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (code) => {
    try {
      setLoading(true);
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/auth/google-login/`
      const REDIRECT_URI = window.location.origin + "/google-callback";
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code,
          redirect_uri: REDIRECT_URI
        })
      });

      if (response.ok) {
        const data = await response.json();
        onSuccessfulLogin(data)
      } else {
        const data = await response.json();
        setError(data);
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col items-center justify-center transition-all duration-500">
      <div className='h-[60px]'></div>
      {/* SVG Illustration */}
      <div className="mb-4 animate-fade-in">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="40" fill="#6366F1" fillOpacity="0.15" />
          <path d="M40 20C31.1634 20 24 27.1634 24 36C24 44.8366 31.1634 52 40 52C48.8366 52 56 44.8366 56 36C56 27.1634 48.8366 20 40 20ZM40 48C33.3726 48 28 42.6274 28 36C28 29.3726 33.3726 24 40 24C46.6274 24 52 29.3726 52 36C52 42.6274 46.6274 48 40 48Z" fill="#6366F1" />
        </svg>
      </div>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 dark:border-gray-700 animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Welcome Back! ✨</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Please sign in to continue</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Username
            </label>
            <InputText
              value={credentials.username}
              onChange={(e) => setCredentials(prev => ({
                ...prev,
                username: e.target.value
              }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md"
              placeholder="Enter your username"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Password
            </label>
            <InputText
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials(prev => ({
                ...prev,
                password: e.target.value
              }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center animate-shake">
              {error}
            </div>
          )}

          {/* Nút Login cơ bản, hiện đại, có icon, giữ nguyên logic */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 border-0 text-white font-semibold py-2 rounded-lg shadow-md transition-all duration-200 focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" /></svg>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className='w-full flex justify-center mt-5 text-gray-400 dark:text-gray-500'>or</div>
        {/* Nút Login with Google cơ bản, hiện đại, có icon, giữ nguyên logic */}
        <div className='mt-5'>
          <GoogleAuthCode
            onAuthCode={loginWithGoogle}
            render={renderProps => (
              <button
                type="button"
                onClick={renderProps.onClick}
                disabled={renderProps.disabled}
                className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-2 rounded-lg shadow-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <svg className="h-5 w-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.87-6.87C35.64 2.7 30.13 0 24 0 14.82 0 6.88 5.8 2.69 14.09l8.01 6.22C12.6 13.99 17.85 9.5 24 9.5z" /><path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.01l7.19 5.6C43.98 37.13 46.1 31.3 46.1 24.55z" /><path fill="#FBBC05" d="M10.7 28.31c-1.13-3.36-1.13-6.96 0-10.32l-8.01-6.22C.99 15.1 0 19.41 0 24c0 4.59.99 8.9 2.69 12.23l8.01-6.22z" /><path fill="#EA4335" d="M24 48c6.13 0 11.64-2.02 15.87-5.5l-7.19-5.6c-2.01 1.35-4.59 2.15-8.68 2.15-6.15 0-11.4-4.49-13.3-10.59l-8.01 6.22C6.88 42.2 14.82 48 24 48z" /><path fill="none" d="M0 0h48v48H0z" /></g></svg>
                Login with Google
              </button>
            )}
          />
        </div>
      </div>
    </div>
  );
}

export default LoginPage;