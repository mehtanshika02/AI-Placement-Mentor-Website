import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Button } from '../components/button';
import { GlassCard } from '../components/glass-card';
import { Heart, Wind, Sparkles, CheckCircle2, Play } from 'lucide-react';
import { motion } from 'motion/react';

export function ConfidenceCoach() {
  const [isBreathing, setIsBreathing] = useState(false);
  const [showAffirmations, setShowAffirmations] = useState(true);

  const breathingTips = [
    {
      title: 'Box Breathing',
      description: 'Inhale for 4s, hold 4s, exhale 4s, hold 4s',
      icon: Wind,
    },
    {
      title: 'Deep Belly Breathing',
      description: 'Breathe deeply into your diaphragm',
      icon: Heart,
    },
    {
      title: '4-7-8 Technique',
      description: 'Inhale 4s, hold 7s, exhale 8s',
      icon: Sparkles,
    },
  ];

  const affirmations = [
    "I am well-prepared and confident in my abilities",
    "I communicate clearly and effectively",
    "I handle challenges with composure and creativity",
    "My skills and experience make me valuable",
    "I learn and grow from every interview",
    "I project confidence and positivity",
  ];

  const startBreathing = () => {
    setIsBreathing(true);
    setTimeout(() => setIsBreathing(false), 60000); // 60 seconds
  };

  return (
    <div className="min-h-screen bg-bg relative overflow-hidden">
      {/* Calming gradient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-neon-primary/10 via-transparent to-neon-secondary/10" />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/4 right-1/4 w-96 h-96 gradient-purple-radial"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-neon-primary/10 rounded-full blur-3xl"
        />
      </div>

      <Navbar />

      <div className="relative z-10 max-w-5xl mx-auto px-8 pt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="text-center space-y-4">
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="inline-block"
            >
              <div className="w-24 h-24 mx-auto rounded-full gradient-primary flex items-center justify-center glow-blue mb-6">
                <Heart className="w-12 h-12 text-bg" />
              </div>
            </motion.div>

            <h1 className="text-5xl font-semibold">Confidence Coach</h1>
            <p className="text-xl text-text-muted max-w-2xl mx-auto">
              Take a moment to center yourself. Practice breathing exercises and positive affirmations 
              to boost your confidence before interviews.
            </p>
          </div>

          {/* Breathing Exercise */}
          {isBreathing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center py-12"
            >
              <div className="relative">
                <motion.div
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.8, 0.3, 0.8],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-64 h-64 rounded-full gradient-primary glow-blue"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{
                      opacity: [1, 0.5, 1],
                    }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="text-center space-y-2"
                  >
                    <div className="text-2xl font-semibold">Breathe</div>
                    <div className="text-sm text-text-muted">In... Hold... Out...</div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Breathing Techniques */}
          {!isBreathing && (
            <div className="grid grid-cols-3 gap-6">
              {breathingTips.map((tip, idx) => (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <GlassCard hover={true} className="space-y-4 text-center h-full">
                    <div className="w-16 h-16 mx-auto rounded-2xl gradient-primary flex items-center justify-center">
                      <tip.icon className="w-8 h-8 text-bg" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">{tip.title}</h3>
                      <p className="text-sm text-text-muted">{tip.description}</p>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          )}

          {/* Start Breathing Button */}
          {!isBreathing && (
            <div className="flex justify-center">
              <Button
                variant="primary"
                onClick={startBreathing}
                className="px-12 py-4 text-lg"
              >
                <Play className="w-5 h-5 mr-2" />
                Start 60-Second Breathing
              </Button>
            </div>
          )}

          {/* Affirmations Section */}
          <GlassCard hover={false} className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-bg" />
                </div>
                <h2 className="text-2xl font-semibold">Positive Affirmations</h2>
              </div>
              
              <button
                onClick={() => setShowAffirmations(!showAffirmations)}
                className="text-sm text-neon-primary hover:text-neon-primary/80 transition-colors"
              >
                {showAffirmations ? 'Hide' : 'Show'}
              </button>
            </div>

            {showAffirmations && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-4"
              >
                {affirmations.map((affirmation, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl glass hover:bg-surface-hover transition-all cursor-pointer group"
                  >
                    <CheckCircle2 className="w-5 h-5 text-success mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform" />
                    <p className="text-sm text-text-muted group-hover:text-text transition-colors">
                      {affirmation}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </GlassCard>

          {/* Tips Card */}
          <div className="grid grid-cols-2 gap-6">
            <GlassCard hover={false} className="space-y-4">
              <h3 className="text-xl font-semibold">Before Your Interview</h3>
              <ul className="space-y-3 text-sm text-text-muted">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                  <span>Practice breathing exercises for 5 minutes</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                  <span>Read your affirmations aloud</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                  <span>Visualize success and positive outcomes</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neon-primary mt-0.5 flex-shrink-0" />
                  <span>Stay hydrated and take short breaks</span>
                </li>
              </ul>
            </GlassCard>

            <GlassCard hover={false} className="bg-gradient-to-br from-neon-primary/10 to-neon-secondary/10 border-neon-primary/20 space-y-4">
              <Sparkles className="w-8 h-8 text-neon-primary" />
              <h3 className="text-xl font-semibold">Ready to Practice?</h3>
              <p className="text-sm text-text-muted">
                Apply your newfound confidence in a mock interview session
              </p>
              <div className="flex gap-3">
                <Link to="/interview" className="flex-1">
                  <Button variant="primary" className="w-full">
                    Start Interview
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="secondary">
                    Dashboard
                  </Button>
                </Link>
              </div>
            </GlassCard>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
