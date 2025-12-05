
import React from 'react';
import { User, UserRole, ViewState } from '../types';
import { Menu, X, Sun, Moon, Bell, LogOut, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  setView: (view: ViewState) => void;
  darkMode: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
  currentView: ViewState;
}

const Navbar: React.FC<NavbarProps> = ({ user, setView, darkMode, toggleTheme, onLogout, currentView }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const navLinkClass = (isActive: boolean) => 
    `px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
      isActive 
        ? 'bg-primary text-white' 
        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
    }`;

  const handleNav = (view: ViewState) => {
    setView(view);
    setIsOpen(false);
  };

  return (
    <nav className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => handleNav('HOME')}>
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              NMIT Portal
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <span onClick={() => handleNav('HOME')} className={navLinkClass(currentView === 'HOME')}>Home</span>
              <span onClick={() => handleNav('SEARCH')} className={navLinkClass(currentView === 'SEARCH')}>Search</span>
              
              {user && (
                <>
                  <span onClick={() => handleNav('POST_LOST')} className={navLinkClass(currentView === 'POST_LOST')}>Report Lost</span>
                  <span onClick={() => handleNav('POST_FOUND')} className={navLinkClass(currentView === 'POST_FOUND')}>Report Found</span>
                  
                  {user.role === UserRole.ADMIN ? (
                     <span onClick={() => handleNav('ADMIN_DASHBOARD')} className={navLinkClass(currentView === 'ADMIN_DASHBOARD')}>Admin Panel</span>
                  ) : (
                     <span onClick={() => handleNav('USER_DASHBOARD')} className={navLinkClass(currentView === 'USER_DASHBOARD')}>Dashboard</span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Side Icons */}
          <div className="hidden md:flex items-center space-x-4">
             {/* Theme Toggle */}
             <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             {user ? (
               <div className="flex items-center space-x-4">
                 <button className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300">
                    <Bell size={20} />
                    <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
                 </button>
                 
                 <div className="flex items-center space-x-2 cursor-pointer" onClick={() => handleNav('PROFILE')}>
                   <img src={user.avatar || "https://picsum.photos/32/32"} alt="User" className="h-8 w-8 rounded-full border border-gray-300" />
                   <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{user.name}</span>
                 </div>

                 <button onClick={onLogout} className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
                   <LogOut size={20} />
                 </button>
               </div>
             ) : (
               <div className="space-x-2">
                 <button onClick={() => handleNav('LOGIN')} className="px-4 py-2 text-sm font-medium text-primary hover:text-primary/80">Login</button>
                 <button onClick={() => handleNav('REGISTER')} className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-md">Register</button>
               </div>
             )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-slate-800 px-2 pt-2 pb-3 space-y-1 sm:px-3 shadow-lg border-t dark:border-slate-700">
           <span onClick={() => handleNav('HOME')} className={`block ${navLinkClass(currentView === 'HOME')}`}>Home</span>
           <span onClick={() => handleNav('SEARCH')} className={`block ${navLinkClass(currentView === 'SEARCH')}`}>Search Items</span>
           
           {user ? (
             <>
               <span onClick={() => handleNav('POST_LOST')} className={`block ${navLinkClass(currentView === 'POST_LOST')}`}>Report Lost</span>
               <span onClick={() => handleNav('POST_FOUND')} className={`block ${navLinkClass(currentView === 'POST_FOUND')}`}>Report Found</span>
               <span onClick={() => handleNav(user.role === UserRole.ADMIN ? 'ADMIN_DASHBOARD' : 'USER_DASHBOARD')} className={`block ${navLinkClass(currentView === 'USER_DASHBOARD')}`}>Dashboard</span>
               <span onClick={() => handleNav('PROFILE')} className={`block ${navLinkClass(currentView === 'PROFILE')}`}>My Profile</span>
               <div className="border-t dark:border-slate-700 pt-2 mt-2">
                 <button onClick={onLogout} className="w-full text-left px-3 py-2 text-red-500 font-medium">Logout</button>
               </div>
             </>
           ) : (
             <div className="border-t dark:border-slate-700 pt-2 mt-2 flex flex-col space-y-2">
                <button onClick={() => handleNav('LOGIN')} className="block w-full text-left px-3 py-2 text-primary">Login</button>
                <button onClick={() => handleNav('REGISTER')} className="block w-full text-left px-3 py-2 text-white bg-primary rounded">Register</button>
             </div>
           )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
