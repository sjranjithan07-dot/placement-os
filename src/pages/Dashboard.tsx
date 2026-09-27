import React, { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Code2, Brain, TrendingUp, Calendar, Clock, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardStats {
  resumeScore: number;
  interviewsCompleted: number;
  codingProblems: number;
  daysStreak: number;
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    resumeScore: 78,
    interviewsCompleted: 5,
    codingProblems: 23,
    daysStreak: 12,
  });

  const [userName, setUserName] = useState('Student');

  useEffect(() => {
    // TODO: Fetch user data from API
    setUserName('Candidate');
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  };

  return (
    <div className="post-login-shell min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Header Section */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Welcome back, <span className="os-gradient-text">{userName}</span>
              </h1>
              <p className="text-slate-500 mt-1">Let's continue your placement journey</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="os-btn-secondary">
                <Calendar size={18} />
                View Schedule
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          {/* Resume Score Card */}
          <motion.div variants={itemVariants} className="os-card-interactive">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                  <BarChart3 className="text-indigo-600" size={24} />
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  +8% this week
                </span>
              </div>
              <p className="text-slate-600 text-sm font-medium">Resume Score</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">{stats.resumeScore}%</p>
              <p className="text-slate-500 text-xs mt-3">AI-powered analysis • Update to improve</p>
            </div>
          </motion.div>

          {/* Interviews Completed */}
          <motion.div variants={itemVariants} className="os-card-interactive">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
                  <Brain className="text-cyan-600" size={24} />
                </div>
                <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                  3 pending
                </span>
              </div>
              <p className="text-slate-600 text-sm font-medium">Interview Sessions</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">{stats.interviewsCompleted}</p>
              <p className="text-slate-500 text-xs mt-3">Mock interviews completed</p>
            </div>
          </motion.div>

          {/* Coding Problems */}
          <motion.div variants={itemVariants} className="os-card-interactive">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg">
                  <Code2 className="text-emerald-600" size={24} />
                </div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                  Medium: 12
                </span>
              </div>
              <p className="text-slate-600 text-sm font-medium">DSA Problems Solved</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">{stats.codingProblems}</p>
              <p className="text-slate-500 text-xs mt-3">Easy: 8 • Hard: 3</p>
            </div>
          </motion.div>

          {/* Streak */}
          <motion.div variants={itemVariants} className="os-card-interactive">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-rose-50 to-pink-50 rounded-lg">
                  <Zap className="text-rose-600" size={24} />
                </div>
                <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-1 rounded-full">
                  Keep it up!
                </span>
              </div>
              <p className="text-slate-600 text-sm font-medium">Current Streak</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">{stats.daysStreak}</p>
              <p className="text-slate-500 text-xs mt-3">Days of consistent prep</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Active Learning Paths */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="os-card p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Active Learning Paths</h2>
                  <p className="text-slate-500 text-sm mt-1">Adaptive journeys tailored to your pace</p>
                </div>
                <button className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm">
                  View All →
                </button>
              </div>

              <div className="space-y-4">
                {/* Path Card 1 */}
                <div className="border border-slate-200 rounded-lg p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <BookOpen size={20} className="text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">DSA Mastery</h3>
                        <p className="text-xs text-slate-500">Data Structures & Algorithms</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                      60%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-2 rounded-full"
                      style={{ width: '60%' }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">45 problems completed • Next: Trees & Graphs</p>
                </div>

                {/* Path Card 2 */}
                <div className="border border-slate-200 rounded-lg p-4 hover:border-cyan-300 hover:bg-cyan-50/30 transition-all cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-cyan-100 rounded-lg">
                        <Brain size={20} className="text-cyan-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">Interview Prep</h3>
                        <p className="text-xs text-slate-500">Behavioral & Technical</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 bg-cyan-100 text-cyan-700 rounded">
                      75%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full"
                      style={{ width: '75%' }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">8 sessions completed • AI mentor available</p>
                </div>

                {/* Path Card 3 */}
                <div className="border border-slate-200 rounded-lg p-4 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Code2 size={20} className="text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">Coding Practice</h3>
                        <p className="text-xs text-slate-500">LeetCode & HackerRank</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 bg-emerald-100 text-emerald-700 rounded">
                      45%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-600 h-2 rounded-full"
                      style={{ width: '45%' }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">23 problems solved • Focus: Arrays & Strings</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Sidebar */}
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.5 }}
            className="space-y-6"
          >
            {/* Quick Actions */}
            <div className="os-card p-6">
              <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="os-btn-primary w-full justify-center">
                  <Brain size={18} />
                  Start Interview
                </button>
                <button className="os-btn-secondary w-full justify-center">
                  <Code2 size={18} />
                  Solve Problem
                </button>
                <button className="os-btn-secondary w-full justify-center">
                  <BookOpen size={18} />
                  AI Mentor
                </button>
              </div>
            </div>

            {/* Next Milestone */}
            <div className="os-card p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={20} className="text-indigo-600" />
                <h3 className="font-bold text-slate-900">Next Milestone</h3>
              </div>
              <p className="text-slate-600 text-sm mb-4">Complete 50 DSA problems to unlock</p>
              <div className="bg-white/60 rounded-lg p-3">
                <p className="text-xs text-slate-600 mb-2">Progress: 23/50</p>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full"
                    style={{ width: '46%' }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-3">27 more problems to go</p>
            </div>

            {/* Upcoming Events */}
            <div className="os-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={20} className="text-slate-600" />
                <h3 className="font-bold text-slate-900">This Week</h3>
              </div>
              <div className="space-y-3">
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">Monday</p>
                  <p className="text-xs text-slate-500">Mock interview • 2:00 PM</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">Wednesday</p>
                  <p className="text-xs text-slate-500">Resume review • 4:30 PM</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">Friday</p>
                  <p className="text-xs text-slate-500">Company blueprint • 3:00 PM</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom CTA Section */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.6 }}
          className="mt-12 os-card p-8 bg-gradient-to-r from-indigo-50 via-purple-50 to-indigo-50 border-indigo-200"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Unlock Premium Mentoring</h3>
              <p className="text-slate-600 text-sm mt-2">
                Get 1-on-1 guidance from industry experts. Limited slots available.
              </p>
            </div>
            <button className="os-btn-primary mt-4 md:mt-0 whitespace-nowrap">
              Explore Premium
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
