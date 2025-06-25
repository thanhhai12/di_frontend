import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile } from '../../../action/UserProfile';
import { GoogleLogin } from '@react-oauth/google';
import { useGoogleLogin } from '@react-oauth/google';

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

  const loginWithGoogle = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async codeResponse => {
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/auth/google-login/`
        const response = await fetch(url_builder, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: codeResponse.code,
            redirect_uri: window.location.origin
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
    },
    onError: res => {
      console.log(res);
    }
  });

  return (
    <div className="bg-gray-100 dark:bg-gray-900 flex flex-col items-center justify-center">
      <div className='h-[100px]'></div>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome Back! ✨</h1>
          <p className="text-gray-600 dark:text-gray-400">Please sign in to continue</p>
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
              className="w-full"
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
              className="w-full"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          <Button
            type="submit"
            label={loading ? 'Signing in...' : 'Sign In'}
            disabled={loading}
            className="w-full"
          />
          <div className='w-full flex justify-center mt-5'>or</div>
          <GoogleLogin
            ux_mode='popup'
            onSuccess={loginWithGoogle}
            onError={() => {
              setError('Sign in with Google failed!')
            }}
          />
        </form>
      </div>
    </div>
  );
}

export default LoginPage;