import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Button } from '../components/button';
import { Sparkles, Target, Brain, TrendingUp, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';


export function Home() {
  return (
    <div className="min-h-screen bg-bg relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 gradient-purple-radial" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-neon-primary/10 rounded-full blur-3xl" />
        
        {/* AI Network pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="1.5" fill="#00E5FF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <Navbar />

      <div className="relative z-10 max-w-7xl mx-auto px-8 pt-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[calc(100vh-200px)]">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-neon-primary/30"
              >
                <Sparkles className="w-4 h-4 text-neon-primary" />
                <span className="text-sm text-text-muted">AI-Powered Placement Preparation</span>
              </motion.div>

              <h1 className="text-6xl font-semibold leading-tight">
                Crack Your{' '}
                <span className="text-gradient-primary">Placement</span>
                <br />
                with AI
              </h1>

              <p className="text-xl text-text-muted leading-relaxed">
                Master interviews, optimize your resume, and track your progress with our intelligent AI mentor. Get personalized feedback and practice in a realistic environment.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Link to="/resume">
                <Button variant="primary">
                  Get Started
                </Button>
              </Link>
              <Link to="/interview">
                <Button variant="secondary">
                  Try Mock Interview
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <span className="text-sm text-text-muted">AI-Powered Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <span className="text-sm text-text-muted">Real-time Feedback</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <span className="text-sm text-text-muted">Personalized Roadmap</span>
              </div>
            </div>
          </motion.div>

          {/* Right - AI Avatar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative flex flex-col items-center justify-center space-y-8"
          >
            <div className="relative">
              {/* Glow rings */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-full gradient-purple-radial blur-3xl"
              />
              
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.5, 0.7, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5,
                }}
                className="absolute inset-0 rounded-full bg-neon-primary/20 blur-2xl"
              />

              {/* Main avatar container */}
              <div className="relative w-80 h-80 glass rounded-full flex items-center justify-center border-2 border-neon-primary/30 glow-blue">
                <div className="absolute inset-8 rounded-full gradient-primary opacity-20" />
                
                <div className="relative z-10 space-y-4 text-center">
                  <div className="flex justify-center">
                    <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center glow-blue">
                      <Brain className="w-12 h-12 text-bg" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-2xl font-semibold">AI Mentor</h3>
                    <p className="text-text-muted">Your Personal Guide</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats cards below avatar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-md">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass rounded-xl p-4 text-center border border-neon-primary/30 hover:border-neon-primary/50 hover:glow-blue-soft transition-all"
              >
                <Target className="w-6 h-6 text-neon-primary mx-auto mb-2" />
                <div className="text-xl font-semibold">85%</div>
                <div className="text-xs text-text-muted mt-1">Success</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="glass rounded-xl p-4 text-center border border-neon-secondary/30 hover:border-neon-secondary/50 hover:glow-purple-soft transition-all"
              >
                <Brain className="w-6 h-6 text-neon-secondary mx-auto mb-2" />
                <div className="text-xl font-semibold">500+</div>
                <div className="text-xs text-text-muted mt-1">Students</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="glass rounded-xl p-4 text-center border border-accent-cyan/30 hover:border-accent-cyan/50 hover:glow-blue-soft transition-all"
              >
                <TrendingUp className="w-6 h-6 text-accent-cyan mx-auto mb-2" />
                <div className="text-xl font-semibold">4.9</div>
                <div className="text-xs text-text-muted mt-1">Rating</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 mt-24">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex items-center justify-between text-sm text-text-muted">
            <p>© 2026 AI Placement Mentor. All rights reserved.</p>
            <div className="flex items-center gap-8">
              <Link to="/privacy" className="hover:text-neon-primary transition-colors">Privacy</Link>
              <Link to="/terms" className="hover:text-neon-primary transition-colors">Terms</Link>
              <Link to="/contact" className="hover:text-neon-primary transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}