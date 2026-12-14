import React from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  TrendingUp,
  Zap,
  Target,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';

const TIER_DATA = [
  {
    tier: 'Tier 1',
    title: 'Top Product & Tech Giants',
    icon: <Zap className="w-6 h-6" />,
    companies: 'Google, Amazon, Microsoft, Razorpay',
    pay: '₹30L – ₹1Cr+',
    pros: 'Global pay parity, strong equity (RSUs), and the highest engineering bar.',
    focus: 'Deep technical depth and bounded risk.',
    color: 'from-emerald-500/20 to-emerald-900/20',
    borderColor: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
    hoverGlow: 'group-hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.3)]'
  },
  {
    tier: 'Tier 2',
    title: 'Scale-ups & SaaS Leaders',
    icon: <TrendingUp className="w-6 h-6" />,
    companies: 'Freshworks, Zoho, Series C-E Startups',
    pay: '₹18L – ₹45L',
    pros: 'Competitive comp, high ownership, and great engineering culture.',
    focus: 'Broad scope, building 0-to-1 features.',
    color: 'from-blue-500/20 to-blue-900/20',
    borderColor: 'border-blue-500/30',
    iconColor: 'text-blue-400',
    hoverGlow: 'group-hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)]'
  },
  {
    tier: 'Tier 3',
    title: 'IT Services & Early Startups',
    icon: <Building2 className="w-6 h-6" />,
    companies: 'TCS, Infosys, Wipro, Accenture',
    pay: '₹4L – ₹15L',
    pros: 'Hands-on experience, brand stability, good stepping stone.',
    focus: 'Client/project-driven, delivery optimization.',
    color: 'from-purple-500/20 to-purple-900/20',
    borderColor: 'border-purple-500/30',
    iconColor: 'text-purple-400',
    hoverGlow: 'group-hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)]'
  }
];

export const TierRealitySection: React.FC = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-[#222228]">
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
        <Badge variant="ai" size="sm" icon={<Target className="w-3.5 h-3.5 text-primary-300" />}>
          The Industry Reality
        </Badge>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight">
          Understand the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">Tier System</span>
        </h2>
        <p className="text-[#8E8EA0] text-sm sm:text-base leading-relaxed">
          The Indian tech market is huge. A "Software Engineer" job can mean a ₹6 LPA role at a services firm or a ₹70 LPA role at a top decacorn. Here is the actual taxonomy we prepare you for.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {/* Decorative background blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-primary-900/10 blur-[100px] rounded-full pointer-events-none" />

        {TIER_DATA.map((tier, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: idx * 0.2 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className={`group relative flex flex-col p-8 rounded-3xl bg-[#0B0B0D] border ${tier.borderColor} transition-all duration-300 ${tier.hoverGlow} overflow-hidden`}
          >
            {/* Gradient background layer */}
            <div className={`absolute inset-0 bg-gradient-to-br ${tier.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            <div className="relative z-10 flex-1 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl bg-[#14141B] border ${tier.borderColor} ${tier.iconColor}`}>
                  {tier.icon}
                </div>
                <div className={`font-mono text-xs font-bold px-3 py-1 rounded-full border ${tier.borderColor} ${tier.iconColor} bg-[#14141B]`}>
                  {tier.tier}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-2">{tier.title}</h3>
                <p className="text-xs font-mono text-[#8E8EA0]">{tier.companies}</p>
              </div>

              {/* Stats */}
              <div className="py-4 border-y border-[#222228] space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs text-[#636375] uppercase tracking-wider font-semibold">Typical Pay</span>
                  <span className={`text-lg font-black font-mono ${tier.iconColor}`}>{tier.pay}</span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4 pt-2">
                <div>
                  <span className="text-xs text-[#636375] uppercase tracking-wider font-semibold block mb-1">Pros</span>
                  <p className="text-sm text-[#8E8EA0] leading-relaxed">{tier.pros}</p>
                </div>
                <div>
                  <span className="text-xs text-[#636375] uppercase tracking-wider font-semibold block mb-1">Reality</span>
                  <p className="text-sm text-[#8E8EA0] leading-relaxed">{tier.focus}</p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
