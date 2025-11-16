
import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Role } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  role: Role | null;
}

const GoogleIcon: React.FC = () => (
    <svg className="w-5 h-5 mr-2" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
        <path fill="currentColor" d="M488 261.8C488 403.3 381.5 512 244 512 110.3 512 0 401.7 0 265.2 0 128.5 110.3 19.2 244 19.2c71.2 0 133.2 29.3 177.3 73.1l-62.5 62.5C335.7 132.2 294.3 112 244 112c-83.3 0-151.7 67.9-151.7 153.2 0 85.3 68.4 153.2 151.7 153.2 97.4 0 135.2-72.1 138.8-106.3H244v-76.4h239.1c4.8 26.2 7.8 54.3 7.8 84.8z"></path>
    </svg>
);

const FacebookIcon: React.FC = () => (
    <svg className="w-5 h-5 mr-2" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="facebook-f" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512">
        <path fill="currentColor" d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"></path>
    </svg>
);


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess, role }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  if (!role) return null;

  const roleName = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Welcome, ${roleName}!`}>
      <div className="w-full">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('login')}
            className={`w-1/2 py-4 text-center font-semibold transition-colors ${activeTab === 'login' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`w-1/2 py-4 text-center font-semibold transition-colors ${activeTab === 'signup' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            Sign Up
          </button>
        </div>

        <div className="p-2 pt-6">
            <div className="space-y-4">
                 <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" id="email" className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" placeholder="you@example.com" />
                </div>
                 <div>
                    <label htmlFor="password-auth" className="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" id="password-auth" className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" placeholder="••••••••" />
                </div>
            </div>

            <Button onClick={onLoginSuccess} className="w-full mt-6">
                {activeTab === 'login' ? 'Login' : 'Create Account'}
            </Button>

            <div className="my-6 flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-sm">OR</span>
                <div className="flex-grow border-t border-gray-300"></div>
            </div>

            <div className="space-y-3">
                 <button onClick={onLoginSuccess} className="w-full inline-flex justify-center items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    <GoogleIcon />
                    Sign in with Google
                 </button>
                 <button onClick={onLoginSuccess} className="w-full inline-flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm bg-[#1877F2] text-sm font-medium text-white hover:bg-[#166fe5]">
                    <FacebookIcon />
                    Sign in with Facebook
                 </button>
            </div>
        </div>
      </div>
    </Modal>
  );
};

export default AuthModal;
