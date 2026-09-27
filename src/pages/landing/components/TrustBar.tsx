import React from 'react';

const COMPANIES = [
  { icon: 'cloud',          label: 'GOOGLE CLOUD'        },
  { icon: 'shopping_cart',  label: 'AMAZON AWS'          },
  { icon: 'window',         label: 'MICROSOFT IDC'       },
  { icon: 'all_inclusive',  label: 'META REALITY'        },
  { icon: 'flash_on',       label: 'FLIPKART'            },
  { icon: 'corporate_fare', label: 'ZOHO CORP'           },
  { icon: 'hub',            label: 'INFOSYS SPECIALIST'  },
  { icon: 'code',           label: 'ORACLE HYDERABAD'    },
  { icon: 'bolt',           label: 'DE SHAW INDIA'       },
];

const ICON_COLORS = ['text-primary', 'text-tertiary', 'text-secondary'];

const PLACEMENTS = [
  { name: 'Adarsh K.',  company: 'Google',    ctc: '₹48L CTC', color: 'text-tertiary' },
  { name: 'Nisha M.',   company: 'Amazon',    ctc: '₹44L CTC', color: 'text-primary'  },
  { name: 'Pranav V.',  company: 'Microsoft', ctc: '₹42L CTC', color: 'text-secondary'},
  { name: 'Sneha P.',   company: 'Flipkart',  ctc: '₹32L CTC', color: 'text-tertiary' },
  { name: 'Rohan S.',   company: 'Zoho',      ctc: '₹28L CTC', color: 'text-primary'  },
  { name: 'Divya K.',   company: 'Oracle',    ctc: '₹36L CTC', color: 'text-secondary'},
];

export const TrustBar: React.FC = () => {
  // Duplicate arrays for seamless loop
  const companies = [...COMPANIES, ...COMPANIES];
  const placements = [...PLACEMENTS, ...PLACEMENTS];

  return (
    <section className="w-full py-space-xl overflow-hidden relative">
      {/* Edge masks */}
      <div className="absolute left-0 inset-y-0 w-24 bg-gradient-to-r from-background to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-24 bg-gradient-to-l from-background to-transparent z-20 pointer-events-none" />

      {/* Label */}
      <div className="text-center pb-space-md">
        <span className="font-label-caps text-label-caps uppercase text-on-surface-variant tracking-widest">
          ENGINEERING COHORTS PLACED ACROSS GLOBAL INNOVATION HUBS
        </span>
      </div>

      {/* Row 1 — Company logos, scrolling left */}
      <div className="flex overflow-x-hidden group whitespace-nowrap py-space-xs">
        <div className="flex gap-space-md animate-marquee shrink-0">
          {companies.map((c, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-space-sm px-space-lg py-space-sm rounded-full bg-surface-container-lowest shadow-sm shrink-0"
            >
              <span className={`material-symbols-outlined text-[20px] ${ICON_COLORS[i % 3]}`}>
                {c.icon}
              </span>
              <span className="font-telemetry-md text-telemetry-md font-bold tracking-tight text-on-surface">
                {c.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 — Student placements, scrolling right */}
      <div className="flex overflow-x-hidden group whitespace-nowrap mt-space-sm">
        <div className="flex gap-space-md animate-marquee-reverse shrink-0">
          {placements.map((p, i) => (
            <div
              key={i}
              className={`inline-flex items-center gap-space-xs px-space-md py-1 rounded-full bg-surface-container-low font-telemetry-sm text-telemetry-sm shadow-sm shrink-0 ${p.color}`}
            >
              <span className="material-symbols-outlined text-[14px]">verified</span>
              <span>
                {p.name} • Placed at {p.company} • {p.ctc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBar;
