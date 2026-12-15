import React from 'react';
import { Leaf, Flame, Clock, Award, ShieldCheck } from 'lucide-react';
import { lumiereData } from '../../data/restaurantData';

export default function FeaturesStrip() {
  const iconMap = {
    Leaf: Leaf,
    Flame: Flame,
    Clock: Clock,
    Award: Award,
    ShieldCheck: ShieldCheck
  };

  return (
    <section className="bg-[#0c0c10] border-y border-white/5 py-4 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-2">
          {lumiereData.features.map((feature, idx) => {
            const IconComponent = iconMap[feature.icon] || Award;
            return (
              <div 
                key={feature.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.03] transition-colors group cursor-default"
              >
                <div className="w-10 h-10 rounded-full bg-red-950/60 border border-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:border-amber-500/40 group-hover:text-amber-400 transition-all shadow-sm">
                  <IconComponent size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-100 tracking-wider uppercase group-hover:text-amber-400 transition-colors">
                    {feature.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 font-medium leading-tight">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
