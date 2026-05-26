import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCw, Volume2, VolumeX, ChevronLeft, ChevronRight, Activity, Clock, Heart, Award, ArrowLeft, Eye, Video, Wind } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { YOGA_POSES, getYogaTranslation } from '../utils/yogaData';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function YogaWellness() {
  const { language } = useLanguage();
  const [poseIdx, setPoseIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceActive, setVoiceActive] = useState(true);
  const [activeTab, setActiveTab] = useState('svg'); // 'svg' or 'video'

  // Breathing Bubble State (12s cycle: Inhale [4s], Hold [4s], Exhale [4s])
  const [breathingText, setBreathingText] = useState('Inhale');
  const [breathingState, setBreathingState] = useState(0); // 0: inhale, 1: hold, 2: exhale

  const activePose = YOGA_POSES[poseIdx];
  const totalSteps = activePose.steps[language]?.length || activePose.steps.en.length;
  
  const yt = (key) => getYogaTranslation(language, key);

  // Breathing cycle timer
  useEffect(() => {
    const textMapping = {
      en: ['Inhale 🌬️', 'Hold 🌸', 'Exhale 🍃'],
      hi: ['सांस लें (Inhale) 🌬️', 'सांस रोकें (Hold) 🌸', 'सांस छोड़ें (Exhale) 🍃'],
      kn: ['ಉಸಿರು ತಗೆದುಕೊಳ್ಳಿ 🌬️', 'ಉಸಿರು ಹಿಡಿದುಕೊಳ್ಳಿ 🌸', 'ಉಸಿರು ಹೊರಹಾಕಿ 🍃'],
      te: ['ಶ್ವಾಸ ತೀಸುಕೋಂಡಿ 🌬️', 'ಶ್ವಾಸ ನಿಲಪಂಡಿ 🌸', 'ಶ್ವಾಸ ವದಲಂಡಿ 🍃'],
      ta: ['மூச்சை இழுக்கவும் 🌬️', 'மூச்சை நிறுத்தவும் 🌸', 'மூச்சை விடவும் 🍃'],
      ml: ['ശ്വാസമെടുക്കുക 🌬️', 'ശ്വാസം പിടിച്ചുവെക്കുക 🌸', 'ശ്വാസം പുറത്തുവിടുക 🍃'],
      mr: ['श्वास घ्या 🌬️', 'श्वास रोखा 🌸', 'श्वास सोडा 🍃']
    };

    const currentMapping = textMapping[language] || textMapping.en;
    setBreathingText(currentMapping[breathingState]);

    const interval = setInterval(() => {
      setBreathingState(prev => {
        const next = (prev + 1) % 3;
        setBreathingText(currentMapping[next]);
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [language, breathingState]);

  // Auto step cycler (Simulates active play)
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        if (stepIdx < totalSteps - 1) {
          setStepIdx(prev => prev + 1);
        } else {
          setIsPlaying(false);
          toast.success(language === 'hi' ? 'आसन समाप्त! बहुत बढ़िया 🌸' : 'Pose complete! Outstanding job! 🌸');
        }
      }, 7000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, stepIdx, totalSteps]);

  // Trigger voice guide when step index updates
  useEffect(() => {
    if (isPlaying && voiceActive) {
      speakActiveStep();
    }
  }, [stepIdx, isPlaying]);

  const speakActiveStep = () => {
    const textToSpeak = activePose.steps[language]?.[stepIdx] || activePose.steps.en[stepIdx];
    if (window.speakText) {
      window.speakText(textToSpeak);
    } else if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(textToSpeak);
      const mapping = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', mr: 'mr-IN' };
      u.lang = mapping[language] || 'en-IN';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  };

  const handleNextPose = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsPlaying(false);
    setPoseIdx((poseIdx + 1) % YOGA_POSES.length);
    setStepIdx(0);
    setActiveTab('svg');
  };

  const handlePrevPose = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsPlaying(false);
    setPoseIdx((poseIdx - 1 + YOGA_POSES.length) % YOGA_POSES.length);
    setStepIdx(0);
    setActiveTab('svg');
  };

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      toast.success(language === 'hi' ? 'गाइड रोका गया ⏸️' : 'Guidance paused ⏸️');
    } else {
      setIsPlaying(true);
      toast.success(language === 'hi' ? 'गाइड शुरू! आँखें बंद करें 🧘' : 'Guidance playing! Close your eyes 🧘');
      setTimeout(() => speakActiveStep(), 200);
    }
  };

  const handleReset = () => {
    setStepIdx(0);
    setIsPlaying(false);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    toast.success(language === 'hi' ? 'फिर से शुरू किया गया 🔄' : 'Reset to first step 🔄');
  };

  const handleStepClick = (idx) => {
    setStepIdx(idx);
    if (isPlaying && voiceActive) {
      speakActiveStep();
    }
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }} className="bg-gradient-to-br from-pink-50/70 via-white to-emerald-50/50 text-gray-800 relative overflow-hidden">
      
      {/* Decorative Glow Elements */}
      <div className="absolute top-0 left-0 w-[350px] h-[350px] rounded-full bg-pink-200/20 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 right-0 w-[350px] h-[350px] rounded-full bg-emerald-200/15 blur-3xl pointer-events-none z-0" />

      {/* HEADER HUD */}
      <div className="p-5 flex justify-between items-center bg-white border-b border-pink-200 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.history.back()}
            style={{ border: '1.5px solid #fbcfe8' }}
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-pink-500 cursor-pointer shadow-sm hover:bg-pink-50/50 transition-all"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 text-indigo-950">
              🧘 {yt('yogaTitle')} Dashboard
            </h1>
            <p className="text-2xs text-gray-500 font-semibold">{yt('yogaSubtitle')}</p>
          </div>
        </div>

        <button
          onClick={() => {
            setVoiceActive(!voiceActive);
            if (voiceActive && window.speechSynthesis) window.speechSynthesis.cancel();
            toast.success(voiceActive ? 'Voice guide muted' : 'Voice guide enabled');
          }}
          style={{ border: voiceActive ? '1.5px solid #fbcfe8' : '1.5px solid #e5e7eb' }}
          className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all shadow-sm ${
            voiceActive 
              ? 'bg-pink-50 text-pink-600' 
              : 'bg-white text-gray-400'
          }`}
          title={voiceActive ? yt('mute') : yt('listen')}
        >
          {voiceActive ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      {/* MAIN DASHBOARD GRID */}
      <div className="max-w-7xl mx-auto p-5 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          
          {/* LEFT COLUMN: Zen Media Player, Controls, and Stepper (lg:col-span-7) */}
          <div className="lg:col-span-7 col-span-12 space-y-6">
            
            {/* Zen Media Player Card */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="overflow-hidden relative p-6 flex flex-col gap-4">
              
              {/* Tab Selector Header */}
              <div className="flex justify-between items-center w-full">
                <div className="flex gap-1.5">
                  <span style={{ border: '1px solid #fbcfe8' }} className="flex items-center gap-1 text-3xs font-black uppercase px-2.5 py-1 rounded-full bg-pink-50 text-pink-600">
                    <Award size={10} /> {activePose.difficulty}
                  </span>
                  <span style={{ border: '1px solid #bfdbfe' }} className="flex items-center gap-1 text-3xs font-black uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">
                    <Clock size={10} /> {activePose.duration}
                  </span>
                </div>

                {/* Visual/Video Toggle Switches */}
                <div style={{ border: '1.5px solid #fbcfe8' }} className="flex bg-pink-50 p-1 rounded-xl">
                  <button
                    onClick={() => setActiveTab('svg')}
                    className={`px-3 py-1 rounded-lg text-3xs font-extrabold flex items-center gap-1 cursor-pointer transition-all border-none ${
                      activeTab === 'svg'
                        ? 'bg-pink-500 text-white shadow-md shadow-pink-500/20'
                        : 'text-gray-500 hover:text-pink-600'
                    }`}
                  >
                    <Eye size={10} /> SVG
                  </button>
                  <button
                    onClick={() => setActiveTab('video')}
                    className={`px-3 py-1 rounded-lg text-3xs font-extrabold flex items-center gap-1 cursor-pointer transition-all border-none ${
                      activeTab === 'video'
                        ? 'bg-pink-500 text-white shadow-md shadow-pink-500/20'
                        : 'text-gray-500 hover:text-pink-600'
                    }`}
                  >
                    <Video size={10} /> Video
                  </button>
                </div>
              </div>

              {/* Viewer Area */}
              <div className="flex items-center justify-center min-h-[260px] md:min-h-[320px] w-full bg-pink-50/10 rounded-2xl border border-dashed border-pink-200">
                <AnimatePresence mode="wait">
                  {activeTab === 'svg' ? (
                    <motion.div 
                      key={`svg_${poseIdx}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="py-2"
                    >
                      {activePose.svg}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`video_${poseIdx}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="w-full aspect-video rounded-2xl overflow-hidden border border-pink-100 shadow-inner bg-black"
                    >
                      <iframe
                        src={`https://www.youtube.com/embed/${activePose.videoId}?autoplay=1&mute=1`}
                        title={activePose.title[language] || activePose.title.en}
                        className="w-full h-full border-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* CONTROL HUD BUTTONS */}
            <div className="flex gap-4 justify-center items-center bg-white border border-pink-100 p-4 rounded-3xl shadow-sm">
              <button
                onClick={handleReset}
                style={{ border: '1.5px solid #fbcfe8' }}
                className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-gray-500 hover:text-pink-600 shadow-md cursor-pointer hover:border-pink-300 transition-all"
                title="Reset"
              >
                <RotateCw size={16} />
              </button>

              <button
                onClick={handlePlayToggle}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-white cursor-pointer shadow-lg border-none transition-all ${
                  isPlaying 
                    ? 'bg-pink-600 shadow-pink-200/50 hover:bg-pink-700' 
                    : 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 shadow-pink-500/25 hover:opacity-95'
                }`}
              >
                {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
              </button>

              <button
                onClick={speakActiveStep}
                style={{ border: '1.5px solid #fbcfe8' }}
                className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-pink-600 shadow-md cursor-pointer hover:border-pink-300 transition-all"
                title="Speak Current Step"
              >
                <Volume2 size={16} />
              </button>
            </div>

            {/* STEP-BY-STEP SLIDESHOW CARD */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-6">
              <h3 className="text-xs font-black text-purple-600 uppercase tracking-wider flex items-center gap-1.5 mb-4">
                <Activity size={14} /> {yt('steps')}
              </h3>

              {/* Stepper bubbles indicator */}
              <div className="flex gap-2 mb-5 justify-center">
                {Array.from({ length: totalSteps }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleStepClick(idx)}
                    className={`h-2 rounded-full cursor-pointer transition-all border-none ${
                      idx === stepIdx 
                        ? 'w-8 bg-pink-500' 
                        : 'w-2 bg-pink-200 hover:bg-pink-300'
                    }`}
                  />
                ))}
              </div>

              {/* Active Step Content */}
              <div className="min-h-[110px] flex items-center justify-center p-5 rounded-2xl relative shadow-inner" style={{ border: '1.5px solid #fbcfe8', background: '#fff9fa' }}>
                <div className="absolute top-2 left-2.5 text-2xs font-black text-pink-600 bg-pink-100 border border-pink-200/50 px-2.5 py-0.5 rounded-md">
                  {stepIdx + 1}
                </div>
                
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${poseIdx}_${stepIdx}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="text-xs text-center leading-relaxed text-indigo-950 font-black px-4 mt-2"
                  >
                    {activePose.steps[language]?.[stepIdx] || activePose.steps.en[stepIdx]}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Step navigation controls */}
              <div className="flex justify-between mt-4">
                <button
                  onClick={() => setStepIdx(Math.max(0, stepIdx - 1))}
                  disabled={stepIdx === 0}
                  className="flex items-center gap-1 text-2xs font-extrabold text-gray-400 disabled:opacity-30 cursor-pointer border-none bg-transparent"
                >
                  <ChevronLeft size={14} /> {yt('prev')}
                </button>
                <button
                  onClick={() => setStepIdx(Math.min(totalSteps - 1, stepIdx + 1))}
                  disabled={stepIdx === totalSteps - 1}
                  className="flex items-center gap-1 text-2xs font-extrabold text-pink-500 disabled:opacity-30 cursor-pointer border-none bg-transparent"
                >
                  {yt('next')} <ChevronRight size={14} />
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Poses Sidebar, Breathing Bubble, and Benefits (lg:col-span-5) */}
          <div className="lg:col-span-5 col-span-12 space-y-6">
            
            {/* Zen Yoga Poses Directory Sidebar */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 28, boxShadow: '0 8px 25px rgba(244,63,94,0.03)' }} className="p-6 flex flex-col gap-4">
              <div className="border-b border-pink-50 pb-2 flex items-center gap-2">
                <span className="text-xl">🧘‍♀️</span>
                <div>
                  <h3 className="text-sm font-black text-indigo-950">Yoga Poses Directory</h3>
                  <p className="text-5xs text-gray-500 uppercase tracking-widest font-black mt-0.5">Quick select poses</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 scrollbarWidth-none">
                {YOGA_POSES.map((pose, idx) => {
                  const active = idx === poseIdx;
                  return (
                    <button
                      key={pose.id}
                      onClick={() => {
                        if (window.speechSynthesis) window.speechSynthesis.cancel();
                        setIsPlaying(false);
                        setPoseIdx(idx);
                        setStepIdx(0);
                        setActiveTab('svg');
                        toast.success(`Selected ${pose.title[language] || pose.title.en}! 🧘‍♀️`);
                      }}
                      style={{
                        border: active ? 'none' : '1.5px solid #fbcfe8',
                        transform: active ? 'scale(1.01)' : 'none'
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-black text-left flex items-center justify-between transition-all cursor-pointer ${
                        active 
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md' 
                          : 'bg-white text-indigo-950 hover:bg-pink-50/50'
                      }`}
                    >
                      <span>{pose.title[language] || pose.title.en}</span>
                      <span className="text-3xs opacity-80">{pose.duration}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DYNAMIC BREATHING BUBBLE SECTION */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderRadius: 32, boxShadow: '0 10px 30px rgba(244,63,94,0.03)' }} className="p-8 flex flex-col items-center gap-5 relative overflow-hidden">
              <div className="text-center w-full">
                <h3 className="text-xs font-black text-purple-600 uppercase tracking-widest flex items-center justify-center gap-1.5">
                  <Wind size={14} className="text-pink-500" /> {language === 'hi' ? 'ऐंठन नाशक श्वास गुब्बारा' : 'Calming Cramps Relief Breathing Bubble'}
                </h3>
                <p className="text-4xs text-gray-500 font-bold uppercase tracking-wider mt-1">Inhale (4s) → Hold (4s) → Exhale (4s) Pelvic relaxation cycle</p>
              </div>

              {/* Animated Bubble Container */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                {/* Layer 1 Outer pulsating echo */}
                <motion.div
                  animate={{
                    scale: breathingState === 0 ? [1, 1.45] : breathingState === 1 ? 1.45 : [1.45, 1],
                    opacity: breathingState === 0 ? [0.15, 0.35] : breathingState === 1 ? 0.35 : [0.35, 0.05],
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="absolute w-32 h-32 rounded-full bg-pink-200 blur-lg pointer-events-none"
                />
                {/* Layer 2 Concentric ring */}
                <motion.div
                  animate={{
                    scale: breathingState === 0 ? [1.1, 1.3] : breathingState === 1 ? 1.3 : [1.3, 1.1],
                    rotate: breathingState === 1 ? 360 : 0
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="absolute w-28 h-28 rounded-full border-2 border-dashed border-purple-300 pointer-events-none"
                />
                {/* Active Bubble */}
                <motion.div
                  animate={{
                    scale: breathingState === 0 ? 1.35 : breathingState === 1 ? 1.35 : 1,
                    backgroundColor: breathingState === 0 ? 'rgba(244,63,94,0.22)' : breathingState === 1 ? 'rgba(139,92,246,0.22)' : 'rgba(244,63,94,0.1)',
                    borderColor: breathingState === 0 ? 'rgba(244,63,94,0.5)' : breathingState === 1 ? 'rgba(139,92,246,0.5)' : 'rgba(244,63,94,0.25)',
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-md relative pointer-events-none"
                >
                  <span className="text-2xs font-extrabold text-indigo-950 tracking-wider text-center px-2">
                    {breathingText}
                  </span>
                </motion.div>
              </div>
            </div>

            {/* BENEFITS INFO CARD */}
            <div style={{ background: '#ffffff', border: '1.5px solid #fbcfe8', borderLeft: '4px solid #ec4899', borderRadius: 24, boxShadow: '0 8px 25px rgba(244,63,94,0.03)' }} className="p-5">
              <h3 className="text-xs font-black text-pink-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Heart size={14} fill="rgba(236,72,153,0.15)" /> {yt('benefits')}
              </h3>
              <p className="text-xs leading-relaxed text-gray-800 font-bold">
                {activePose.benefits[language] || activePose.benefits.en}
              </p>
            </div>

          </div>

        </div>
      </div>
      <BottomNav />
    </div>
  );
}
