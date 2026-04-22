import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-6 max-w-md w-full"
      >
        <div className="relative w-64 h-64 mx-auto mb-8">
          {/* Simple abstract SVG illustration for 404 */}
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-indigo-500 drop-shadow-xl">
            <path fill="currentColor" d="M47.7,-57.2C59.4,-45.5,64.8,-28.4,67.6,-11.4C70.4,5.5,70.5,22.4,62.8,36.5C55.2,50.7,39.7,62.1,22.3,68.4C4.8,74.7,-14.7,76,-31.6,69.5C-48.4,62.9,-62.7,48.5,-70.7,31.2C-78.7,13.9,-80.4,-6.4,-73.9,-23.4C-67.4,-40.5,-52.8,-54.2,-37.8,-63.9C-22.8,-73.5,-7.4,-79.1,6.5,-86.3C20.4,-93.6,36.1,-68.8,47.7,-57.2Z" transform="translate(100 100) scale(1.1)" opacity="0.1" />
            <path fill="currentColor" d="M51.2,-53.4C64.6,-40.4,72.4,-21.9,73.1,-3.2C73.8,15.6,67.5,34.5,54.8,48.8C42.1,63.1,23,72.8,3.3,69.1C-16.5,65.3,-35.5,48.1,-48.6,31.7C-61.7,15.2,-68.9,-0.5,-65.4,-14.1C-61.9,-27.7,-47.6,-39.2,-33.5,-51.7C-19.4,-64.1,-5.5,-77.4,6.9,-85.2C19.3,-92.9,37.8,-66.4,51.2,-53.4Z" transform="translate(100 100) scale(0.9)" opacity="0.2" />
            <text x="50%" y="50%" textAnchor="middle" dy=".3em" fontSize="60" fontWeight="bold" fill="currentColor" opacity="0.8">404</text>
          </svg>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Page not found</h1>
          <p className="text-muted-foreground">Sorry, we couldn't find the page you're looking for. It might have been moved or deleted.</p>
        </div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link to="/dashboard">
            <Button size="lg" className="mt-8 rounded-full px-8 shadow-lg shadow-indigo-500/25">
              <Home className="mr-2 w-5 h-5" />
              Go Back to Dashboard
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
