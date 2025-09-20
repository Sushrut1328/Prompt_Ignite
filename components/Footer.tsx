import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
      <div className="container mx-auto py-6 px-4 text-center text-slate-500 dark:text-slate-400">
        <p>&copy; {new Date().getFullYear()} BlogSpace. All rights reserved.</p>
        <p className="text-sm mt-1">Powered by AI and React</p>
      </div>
    </footer>
  );
};

export default Footer;