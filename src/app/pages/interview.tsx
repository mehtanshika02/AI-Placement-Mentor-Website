import { useEffect, useState } from "react";
import { 
  Brain, 
  Mic, 
  MicOff, 
  Settings, 
  Lightbulb, 
  TrendingUp, 
  MessageSquare, 
  Zap, 
  Loader2,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "../components/navbar";
import { GlassCard } from "../components/glass-card";
import { Button } from "../components/button";
import { Textarea } from "../components/textarea";
import { startInterview, sendInterviewMessage } from "../api";

// Speech

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}


// --- Main Component ---

export function Interview() {
  const [answer, setAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  
  const [question, setQuestion] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [nextQuestion, setNextQuestion] = useState("");
  
  const [feedback, setFeedback] = useState({
    strengths: "",
    improvements: ""
  });

  useEffect(() => {
    let isMounted = true;
    async function initInterview() {
      try {
        setLoading(true);
        const res = await startInterview();
        if (!res.success) {
          throw new Error(res.error);
        }
        setSessionId(res.sessionId);
        setQuestion(res.data.nextQuestion);
      } catch (err) {
        if (isMounted) setApiError("Failed to initialize session.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    initInterview();
    return () => { isMounted = false; };
  }, []);

  const handleSubmit = async () => {
    if (!answer.trim() || !sessionId || submitting) return;

    try {
      setApiError("");
      setSubmitting(true);
      const response = await sendInterviewMessage(sessionId, answer);

      if (!response.success) {
        throw new Error(response.error);
      }
      
      setFeedback({
        strengths: response.data.strengths.join(" "),
        improvements: response.data.improvements.join(" ")
      });
      
      setNextQuestion(response.data.nextQuestion);

      // We'll swap the question after the user clicks "Next"
      setShowFeedback(true);
    } catch (err) {
      setApiError("Failed to analyze your response.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (!nextQuestion) return;
    setQuestion(nextQuestion);
    setAnswer("");
    setShowFeedback(false);
    setApiError("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-6">
            <GlassCard className="p-8 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 animate-gradient-x" />
              
              <div className="relative flex flex-col items-center">
                <motion.div
                  animate={{ 
                    scale: isRecording ? [1, 1.1, 1] : 1,
                    boxShadow: isRecording ? ["0 0 0px rgba(59,130,246,0)", "0 0 40px rgba(59,130,246,0.3)", "0 0 0px rgba(59,130,246,0)"] : "0 0 0px rgba(0,0,0,0)"
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center relative z-10"
                >
                  <Brain className="w-14 h-14 text-white drop-shadow-lg" />
                </motion.div>
                
                <h3 className="mt-8 text-xl font-bold text-white tracking-tight">AI Interviewer</h3>
                <div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-slate-900 border border-white/5">
                  <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {isRecording ? "Listening..." : "Active"}
                  </span>
                </div>

                <div className="flex gap-4 mt-10">
                  <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      isRecording 
                      ? "bg-red-500/20 text-red-500 border border-red-500/30 rotate-180" 
                      : "bg-white/5 text-blue-400 border border-white/10 hover:border-blue-500/50"
                    }`}
                  >
                    {isRecording ? <MicOff /> : <Mic />}
                  </button>
                  <button className="w-14 h-14 rounded-2xl bg-white/5 text-slate-500 border border-white/10 hover:text-white hover:border-white/30 transition-all">
                    <Settings />
                  </button>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6 bg-blue-600/5 border-blue-500/10">
              <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-4">Interview Progress</h4>
              <div className="space-y-4">
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 w-1/4 rounded-full" />
                </div>
                <p className="text-xs text-slate-400">Question 1 of 5 • Technical Round</p>
              </div>
            </GlassCard>
          </div>

          {/* Interaction Area */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              {!showFeedback ? (
                <motion.div
                  key="question-area"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <GlassCard className="p-8">
                    <div className="flex gap-6 items-start">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center shrink-0 border border-blue-600/20">
                        <MessageSquare className="text-blue-500 w-6 h-6" />
                      </div>
                      <div className="space-y-4">
                        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-[0.2em]">Live Question</h2>
                        <div className="text-2xl font-medium leading-relaxed text-white">
                          {loading ? (
                            <span className="flex items-center gap-3 text-slate-600 italic">
                              <Loader2 className="animate-spin w-5 h-5" /> Thinking of a challenge...
                            </span>
                          ) : question}
                        </div>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-8 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-lg text-white">Your Response</h3>
                      <span className="text-xs text-slate-500 font-medium tracking-widest uppercase">Markdown supported</span>
                    </div>
                    
                    <Textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Start typing your technical explanation here. Focus on clarity and structure..."
                    />

                    {apiError && (
                      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        {apiError}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 pt-2">
                      <Button 
                        onClick={handleSubmit} 
                        disabled={!answer.trim() || submitting || loading}
                        className="flex-1 text-lg py-4"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="animate-spin mr-3 w-5 h-5" /> 
                            Analyzing Response...
                          </>
                        ) : (
                          <>
                            <Zap className="w-5 h-5 mr-3 fill-current" />
                            Submit for Analysis
                          </>
                        )}
                      </Button>
                      <Button variant="outline" className="sm:w-auto">
                        <Lightbulb className="w-5 h-5 mr-3 text-yellow-500" />
                        Get a Hint
                      </Button>
                    </div>
                  </GlassCard>
                </motion.div>
              ) : (
                <motion.div
                  key="feedback-area"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  <GlassCard className="p-10 border-blue-500/20 bg-gradient-to-b from-blue-600/10 to-transparent">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <Zap className="text-white w-7 h-7" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white tracking-tight">AI Insights</h2>
                        <p className="text-slate-400">Personalized feedback based on your response</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 group hover:border-emerald-500/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 text-emerald-400 font-bold mb-4">
                          <Zap className="w-5 h-5 fill-current" />
                          <span className="uppercase tracking-widest text-xs">Strengths</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-sm italic">"{feedback.strengths}"</p>
                      </motion.div>

                      <motion.div 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-6 rounded-3xl bg-amber-500/5 border border-amber-500/20 group hover:border-amber-500/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 text-amber-400 font-bold mb-4">
                          <TrendingUp className="w-5 h-5" />
                          <span className="uppercase tracking-widest text-xs">Improvements</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-sm italic">"{feedback.improvements}"</p>
                      </motion.div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 mt-12 pt-8 border-t border-white/5">
                      <Button onClick={handleNext} className="flex-1 bg-white text-slate-950 hover:bg-slate-200">
                        Continue to Next Question
                        <ChevronRight className="ml-2 w-5 h-5" />
                      </Button>
                      <Button variant="outline" className="flex-1">
                        Review Full Dashboard
                      </Button>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>
    </div>
  );
}