'use client';

import { forwardRef, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  ArrowLeft, At, ChatCircle, EnvelopeSimple, PaperPlaneTilt, Phone,
  TelegramLogo, User, PencilSimple,
} from '@phosphor-icons/react';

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
  shadeRef: RefObject<HTMLDivElement | null>;
  onWritingChange: (open: boolean) => void;
}

const ContactPeelDock = forwardRef<HTMLDivElement, ContactPeelDockProps>(
  function ContactPeelDock({ shadeRef, onWritingChange }, ref) {
    const formRef = useRef<HTMLFormElement>(null);
    const glareRef = useRef<HTMLSpanElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const backRef = useRef<HTMLButtonElement>(null);
    const [showTooltips, setShowTooltips] = useState(false);
    // Keep focus and input state local. Opening the form should not render
    // the hero, chapter tree or 3D components again.
    const [writing, setWriting] = useState(false);
    const clearHover = useCallback(() => {
      formRef.current?.removeAttribute('data-pointing');
      if (glareRef.current) glareRef.current.style.opacity = '';
    }, []);
    const toggle = useCallback((open: boolean) => {
      onWritingChange(open);
      if (open) clearHover();
      setWriting(open);
    }, [onWritingChange, clearHover]);

    useEffect(() => {
      const desktop = window.matchMedia('(width > 900px) and (hover: hover) and (pointer: fine)');
      const sync = () => setShowTooltips(desktop.matches);
      sync();
      desktop.addEventListener('change', sync);
      return () => desktop.removeEventListener('change', sync);
    }, []);

    useEffect(() => {
      if (!writing) return;
      const trigger = triggerRef.current;
      const form = formRef.current;
      const shade = shadeRef.current;
      const close = () => toggle(false);
      // Focus the form itself on touch so the keyboard waits for a field tap.
      form?.focus({ preventScroll: true });

      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') close();
        if (event.key !== 'Tab' || !form) return;
        const first = form.querySelector('input');
        const last = backRef.current;
        if (event.shiftKey && (document.activeElement === first || document.activeElement === form)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      };
      window.addEventListener('keydown', onKey);
      shade?.addEventListener('click', close);
      return () => {
        window.removeEventListener('keydown', onKey);
        shade?.removeEventListener('click', close);
        trigger?.focus({ preventScroll: true });
      };
    }, [writing, toggle, shadeRef]);

    return (
      <div className="sg-dock-perspective" ref={ref}>
        <form
          ref={formRef}
          className="sg-dock sg-dock--peel sg-dock--straight sg-dock--morphable"
          aria-label={writing ? 'Обсудить проект' : 'Контакты'}
          aria-describedby={writing ? 'contact-title contact-description' : undefined}
          role={writing ? 'dialog' : undefined}
          aria-modal={writing || undefined}
          tabIndex={-1}
          data-lenis-prevent={writing ? '' : undefined}
          onSubmit={(event) => event.preventDefault()}
          onPointerMove={(e) => {
            const glare = glareRef.current;
            if (writing || !glare || e.currentTarget.hasAttribute('data-inquiry')) return;
            const rect = e.currentTarget.getBoundingClientRect();
            // Folding under a stationary cursor can synthesize :hover.
            // Only pointer movement should start the extra footer tilt.
            if (e.pointerType === 'mouse') e.currentTarget.toggleAttribute('data-pointing', true);
            glare.style.setProperty('--gx', `${e.clientX - rect.left}px`);
            glare.style.setProperty('--gy', `${e.clientY - rect.top}px`);
            glare.style.opacity = '1';
          }}
          onPointerLeave={clearHover}
        >
          <div className="sg-dock-glass-shell sg-dock-morph-shell" aria-hidden="true">
            <span className="sg-dock-glass-glare" ref={glareRef} />
            <span className="sg-inquiry-tint" />
          </div>

          {/* Keep the fields mounted so folding the dock preserves the draft. */}
          <div className="sg-inquiry-window">
            <div id="project-inquiry" className="sg-inquiry" inert={!writing}>
              <h2>Обсудить проект</h2>
              <label>
                <User size={19} aria-hidden="true" />
                <input aria-label="Ваше имя" autoComplete="name" placeholder="Ваше имя" />
              </label>
              <label>
                <At size={19} aria-hidden="true" />
                <input aria-label="Как с вами связаться" autoCapitalize="none" spellCheck={false}
                  placeholder="Telegram, почта или телефон" />
              </label>
              <label>
                <PencilSimple size={19} aria-hidden="true" />
                <textarea rows={3} aria-label="Описание проекта" placeholder="Что нужно сделать и в какие сроки?" />
              </label>
            </div>
          </div>

          <div className="sg-dock-channels">
            {contacts.map(({ label, href, icon: Icon }) => (
              <div key={label} className="sg-peel-slot" inert={writing}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="sg-dock-tile sg-peel-item"
                  aria-label={label}
                  title={showTooltips ? label : undefined}
                >
                  <Icon size={20} weight="fill" />
                </a>
              </div>
            ))}
            <button type="button" className="sg-inquiry-back" ref={backRef} inert={!writing}
              onClick={() => toggle(false)}>
              <ArrowLeft size={18} weight="bold" aria-hidden="true" />
              Назад
            </button>
          </div>
          <div className="sg-peel-slot">
            <button
              ref={triggerRef}
              type="button"
              disabled={writing}
              title={writing ? 'Отправка пока недоступна' : undefined}
              aria-controls="project-inquiry"
              aria-expanded={writing}
              aria-haspopup={writing ? undefined : 'dialog'}
              className="sg-btn-orange sg-peel-item"
              onClick={() => toggle(true)}
            >
              <span className="sg-inquiry-action" aria-hidden="true" />
              <span className="sg-inquiry-open" aria-hidden={writing}>Обсудить проект →</span>
              <span className="sg-inquiry-send" aria-hidden={!writing}>
                Отправить <PaperPlaneTilt size={17} weight="fill" aria-hidden="true" />
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }
);

export default ContactPeelDock;
