import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from "react-redux";
import { setUserProfile } from '../../../action/UserProfile';
import { GoogleLogin } from '@react-oauth/google';
import { useGoogleLogin } from '@react-oauth/google';

function InvitationPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const base_url = window.env.API_URL;
      let url_builder = `${base_url}/api/auth/set-password/${email}`
      const response = await fetch(url_builder, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('userToken', data.token);
        dispatch(setUserProfile(data.user))
        navigate('/project-list');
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
    onSuccess: async codeResponse => {
      console.log(codeResponse)
      try {
        const base_url = window.env.API_URL;
        let url_builder = `${base_url}/api/auth/google-login/`
        const response = await fetch(url_builder, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: codeResponse.code,
            redirect_uri: "http://localhost:5173"
          })
        });

        if (response.ok) {
          const data = await response.json();
          localStorage.setItem('userToken', data.token);
          dispatch(setUserProfile(data.user))
          navigate('/project-list');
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
    },
    flow: 'auth-code',
  });

  return (
    <div className="bg-gray-100 dark:bg-gray-900 flex flex-col items-center justify-center">
      <div className='h-[100px]'></div>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome! ✨</h1>
          <p>You are invited to use the DI Platform</p>
          <p className="text-gray-600 dark:text-gray-400">Please set your password or log-in using Google</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </label>
            <InputText
              value={email}
              disabled
              className="w-full"
            />
          </div>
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
            label={loading ? 'Loading...' : 'Create account'}
            disabled={loading}
            className="w-full"
          />
          <div className='w-full flex justify-center mt-5 mb-6'>or</div>
          <GoogleLogin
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

export default InvitationPage;