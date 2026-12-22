'use client';

import { forwardRef } from 'react';
import { TelegramLogo, ChatCircle, EnvelopeSimple, Phone } from '@phosphor-icons/react';

const contacts = [
  { label: 'Telegram', href: 'https://t.me/asphxdel', icon: TelegramLogo },
  {
    label: 'Max',
    href: 'https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8',
    icon: ChatCircle,
  },
  { label: 'Email', href: 'mailto:i@asphxdel.ru', icon: EnvelopeSimple },
  { label: '+7 977 266-20-07', href: 'tel:+79772662007', icon: Phone },
];

interface ContactPeelDockProps {
  ctaLabel?: string;
  ctaHref?: string;
  tilted?: boolean;
  morphable?: boolean;
}

const ContactPeelDock = forwardRef<HTMLDivElement, ContactPeelDockProps>(
  function ContactPeelDock(
    {
      ctaLabel = 'Обсудить проект →',
      ctaHref = 'https://t.me/asphxdel',
      tilted = true,
      morphable = false,
    },
    ref
  ) {
    const isExternal = ctaHref.startsWith('http');

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--gx', `${(e.clientX - rect.left).toFixed(1)}px`);
      e.currentTarget.style.setProperty('--gy', `${(e.clientY - rect.top).toFixed(1)}px`);
      e.currentTarget.style.setProperty('--g-op', '1');
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.style.setProperty('--g-op', '0');
    };

    return (
      <div className="sg-dock-perspective" ref={ref}>
        <div
          className={`sg-dock sg-dock--peel${tilted ? '' : ' sg-dock--straight'}${
            morphable ? ' sg-dock--morphable' : ''
          }`}
          style={{ flexWrap: 'wrap', justifyContent: 'center' }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div
            className={`sg-dock-glass-shell${morphable ? ' sg-dock-morph-shell' : ''}`}
            aria-hidden="true"
          >
            <span className="sg-dock-glass-glare" />
          </div>
          {contacts.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="sg-peel-slot">
                <a
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="sg-dock-tile sg-peel-item"
                  aria-label={c.label}
                  title={c.label}
                >
                  <Icon size={20} weight="fill" />
                </a>
              </div>
            );
          })}
          <div className="sg-peel-slot">
            <a
              href={ctaHref}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="sg-btn-orange sg-peel-item"
              style={{ height: '52px', padding: '0 22px 0 24px', whiteSpace: 'nowrap' }}
            >
              {ctaLabel}
            </a>
          </div>
        </div>
      </div>
    );
  }
);

export default ContactPeelDock;
