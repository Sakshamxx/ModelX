import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative z-10 mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent/90">{eyebrow}</p>
        <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">{title}</h2>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/60">{description}</p>}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 sm:mt-10"
      >
        {children}
      </motion.div>
    </section>
  );
}
