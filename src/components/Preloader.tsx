import { motion } from 'framer-motion';

const profilePhoto = '/gallery/profile-photo-CKHWKAEt.jpg';

export function Preloader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: -100,
        transition: { duration: 0.35, ease: [0.76, 0, 0.24, 1] }
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0c0c0e] select-none"
    >
      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ background: 'radial-gradient(ellipse at center, rgba(255,87,51,0.15) 0%, transparent 70%)' }} />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6">
        {/* Profile Image with delicate custom border */}
        <div className="relative mb-6">
          <motion.div
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-white/10 p-1.5 bg-white/5 shadow-2xl overflow-hidden"
          >
            <img
              src={profilePhoto}
              alt="" aria-hidden="true"
              className="w-full h-full object-cover rounded-full filter contrast-[1.02]"
            />
          </motion.div>
          
          {/* Subtle outer glowing ring */}
          <div className="absolute -inset-1 rounded-full border border-[#FF5733]/20 animate-pulse pointer-events-none" />
        </div>

        {/* Name Reveal */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: 'easeOut' }}
          className="text-2xl sm:text-3xl font-serif italic text-white/95 tracking-[0.12em] text-center"
        >
          Injamul Hoque
        </motion.p>
        
        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          className="text-[10px] sm:text-xs font-sans tracking-[0.25em] uppercase text-white/40 mt-2 text-center"
        >
          Web Developer, SEO and AI Expert
        </motion.p>
        
        {/* Progress Line */}
        <div className="relative w-48 h-[1px] bg-white/10 mt-8 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute top-0 left-0 h-full bg-[#C93A1E] shadow-[0_0_8px_#FF5733]"
          />
        </div>
      </div>
    </motion.div>
  );
}
