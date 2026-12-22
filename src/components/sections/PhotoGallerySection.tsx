import { useState, useEffect, useRef } from 'react';
import { Camera, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Photo {
  id: string;
  url: string;
  size: 'small' | 'medium' | 'large' | 'wide' | 'tall';
  alt: string;
}

const photos: Photo[] = [
  { id: '1', url: '/gallery/1-0ATCqrfv.webp', size: 'tall', alt: 'Injamul Hoque in a red patterned shirt, seated at a wooden table indoors' },
  { id: '2', url: '/gallery/2-Bpg1KHjT.webp', size: 'small', alt: 'Two young men in blue sports shirts holding award crests in front of a Bengali poster wall' },
  { id: '3', url: '/gallery/3-B_6OFn_M.webp', size: 'small', alt: 'Injamul Hoque standing outdoors at night in front of a metal gate' },
  { id: '4', url: '/gallery/4-CWrJ3nQz.webp', size: 'medium', alt: 'Injamul Hoque in a dark blue hoodie, head bowed with hands clasped against a black background' },
  { id: '5', url: '/gallery/5-w2riCHlQ.webp', size: 'tall', alt: 'Injamul Hoque holding a baby, standing with a woman in a hijab outdoors' },
  { id: '6', url: '/gallery/6-B__QxILO.webp', size: 'large', alt: 'Young Injamul Hoque in a maroon t-shirt at night against a dark background' },
  { id: '7', url: '/gallery/7-j-CioVMA.webp', size: 'small', alt: 'Silhouette of Injamul Hoque lifting a baby against an orange sunset sky' },
  { id: '8', url: '/gallery/8-wWJj3kHl.webp', size: 'small', alt: 'Young Injamul Hoque in a blue Matrix t-shirt on a rooftop with city buildings behind' },
  { id: '9', url: '/gallery/9-BoUC57mB.webp', size: 'medium', alt: 'Silhouette of a couple forming a heart around the setting sun over the sea, the man holding a baby' },
  { id: '10', url: '/gallery/10-C5SZoduo.webp', size: 'tall', alt: 'Young Injamul Hoque sitting on tiled steps in a blue t-shirt and sandals' },
  { id: '11', url: '/gallery/11-DwY-WwMD.webp', size: 'small', alt: 'Young Injamul Hoque speaking into a microphone beside a Yellow Touch of Shanta sign' },
  { id: '12', url: '/gallery/12-DE-B88Me.webp', size: 'small', alt: 'Young Injamul Hoque in a white shirt and loosened tie, sitting on a red and white ornate sofa' },
  { id: '13', url: '/gallery/13-BzDe6psW.webp', size: 'tall', alt: 'Five young men standing together outdoors at night' },
  { id: '14', url: '/gallery/14-DQ__tjpG.webp', size: 'small', alt: 'Group of young men sitting on the floor sharing a meal indoors' },
  { id: '15', url: '/gallery/15-BGiMwb7v.webp', size: 'medium', alt: 'Students in yellow panjabis posing with a man in a white panjabi outside a pink building' },
  { id: '16', url: '/gallery/16-CbH_W_Dp.webp', size: 'large', alt: 'Large group of students in yellow panjabis posing on steps outside a building' },
  { id: '17', url: '/gallery/17-B_micVdt.webp', size: 'small', alt: 'Group of young men posing outdoors in front of trees and a building' },
  { id: '18', url: '/gallery/18-BnGlOaRa.webp', size: 'tall', alt: 'Group of young men with backpacks posing in front of a green bus' },
  { id: '19', url: '/gallery/19-CEMACwLZ.webp', size: 'small', alt: 'Group selfie of young men outdoors among trees' },
  { id: '20', url: '/gallery/20-ChRvQ5tf.webp', size: 'medium', alt: 'Large student group posing in front of an orange building with a Bengali sign' },
  { id: '21', url: '/gallery/21-DzqM7zLO.webp', size: 'small', alt: 'Students in yellow panjabis sitting on steps outside a building' },
  { id: '22', url: '/gallery/22-DA4QcpuI.webp', size: 'tall', alt: 'Students in white FCC Batch 2016-17 t-shirts posing outdoors' },
  { id: '23', url: '/gallery/23-DcSS8Lyx.webp', size: 'small', alt: 'Scout group in blue uniforms and caps formed up around a flag on a dirt field' },
  { id: '24', url: '/gallery/24--jmMlipw.webp', size: 'small', alt: 'Scouts in blue uniforms standing in a schoolyard in front of an arched building' },
  { id: '25', url: '/gallery/25-DcyTlOwa.webp', size: 'medium', alt: 'Scouts in blue uniforms lined up in a schoolyard in front of an arched building' },
  { id: '26', url: '/gallery/26-B3kBGXrm.webp', size: 'tall', alt: 'Large group of young men posing outdoors on a brick courtyard' },
  { id: '27', url: '/gallery/27-D3biaTj1.webp', size: 'small', alt: 'Injamul Hoque in a red shirt and sunglasses, sitting on grass among palm trees' },
  { id: '28', url: '/gallery/28-hMt09TjC.webp', size: 'small', alt: 'Childhood portrait of Injamul Hoque in a white panjabi and cap against a painted waterfall backdrop' },
  { id: '29', url: '/gallery/29-CojuHBHR.webp', size: 'medium', alt: 'Top-down view of black formal shoes and trousers standing on dirt ground' },
  { id: '30', url: '/gallery/30-aPQr6BIe.webp', size: 'medium', alt: 'Silhouette of a man with arms outstretched against an orange sunset' },
];

const getSizeClasses = (size: Photo['size']) => {
  switch (size) {
    case 'small':
      return 'col-span-1 row-span-1';
    case 'medium':
      return 'col-span-1 sm:col-span-2 row-span-1';
    case 'large':
      return 'col-span-1 sm:col-span-2 row-span-1 sm:row-span-2';
    case 'wide':
      return 'col-span-1 sm:col-span-2 md:col-span-3 row-span-1';
    case 'tall':
      return 'col-span-1 row-span-1 sm:row-span-2';
    default:
      return 'col-span-1 row-span-1';
  }
};

export function PhotoGallerySection() {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(photos.length);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const isLightboxOpen = activePhotoIndex !== null;

  // Dialog behaviour: move focus in on open, restore it to the opener on
  // close, and stop the page behind from scrolling.
  useEffect(() => {
    if (!isLightboxOpen) return;
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhotoIndex(null);
      if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev !== null ? (prev + 1) % photos.length : null));
      }
      if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) => (prev !== null ? (prev - 1 + photos.length) % photos.length : null));
      }
      if (e.key === 'Tab') {
        // Keep focus inside the modal dialog.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex]);

  return (
    <section id="gallery" className="py-14 bg-white text-[#121212] border-t border-black/5 relative overflow-hidden">
      <div className="container-narrow relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4">
            <Camera className="w-3.5 h-3.5 mr-1.5 inline-block" />
            Photo Gallery
          </span>
          <h2 className="text-3xl md:text-5xl font-bold flex flex-col items-center justify-center gap-1">
            <span className="font-serif font-medium text-[#121212] italic">Moments &</span>
            <span className="font-sans font-black uppercase tracking-tight text-[#C93A1E]">Memories</span>
          </h2>
          <p className="text-[#666666] text-sm md:text-base max-w-xl mx-auto mt-4 font-sans leading-relaxed">
            A glimpse into my professional journey, events, and personal adventures
          </p>
        </div>

        {/* Photo Grid with Original Masonry Layout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 auto-rows-[100px] sm:auto-rows-[120px] gap-1" style={{ gridAutoFlow: 'dense' }}>
          {photos.slice(0, visibleCount).map((photo, index) => (
            <div
              key={photo.id}
              role="button"
              tabIndex={0}
              aria-label={`View photo: ${photo.alt}`}
              aria-haspopup="dialog"
              onClick={() => setActivePhotoIndex(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActivePhotoIndex(index);
                }
              }}
              className={`
                group relative overflow-hidden rounded-lg cursor-pointer
                ${index % 3 === 0 ? 'animate-float' : index % 3 === 1 ? 'animate-wave' : 'animate-bounce-subtle'}
                ${index % 2 === 0 ? 'animate-rotate-3d' : 'animate-tilt'}
                transition-all duration-700 ease-out
                hover:scale-105 hover:z-20 hover:shadow-lg hover:-translate-y-1 focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C93A1E]
                ${getSizeClasses(photo.size)}
              `}
              style={{ 
                animationDelay: `${index * 0.05}s`,
                animationDuration: `${4 + (index % 4)}s`,
              }}
            >
              {/* Image Container */}
              <div className="relative w-full h-full overflow-hidden bg-black/5 border border-black/5 rounded-lg">
                <img
                  src={photo.url}
                  alt={photo.alt}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Clean coral overlay border on hover */}
                <div className="
                  absolute inset-0 
                  border-2 border-transparent group-hover:border-[#FF5733]/40 rounded-lg 
                  transition-all duration-500
                " />

                {/* Corners */}
                <div className="
                  absolute top-2 right-2 w-4 h-4 
                  border-t border-r border-[#C93A1E] 
                  opacity-0 group-hover:opacity-100 
                  transition-all duration-500 
                  group-hover:w-6 group-hover:h-6
                " />
                <div className="
                  absolute bottom-2 left-2 w-4 h-4 
                  border-b border-l border-[#C93A1E] 
                  opacity-0 group-hover:opacity-100 
                  transition-all duration-500
                  group-hover:w-6 group-hover:h-6
                " />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal Gallery */}
      <AnimatePresence>
        {activePhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0c0c0e]/98 backdrop-blur-2xl"
            onClick={() => setActivePhotoIndex(null)}
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Photo viewer: ${photos[activePhotoIndex].alt}`}
              className="relative flex h-full flex-col items-center justify-between py-8"
            >
            {/* Ambient background glow of the active image */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 select-none">
              <img
                src={photos[activePhotoIndex].url}
                alt=""
                className="w-full h-full object-cover filter blur-3xl scale-125 transition-all duration-700"
              />
            </div>

            {/* Top Bar: Title & Close Button */}
            <div className="w-full max-w-7xl px-6 flex justify-between items-center z-50 relative select-none">
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#FF5733] font-sans">
                  Gallery Show
                </span>
                <span aria-live="polite" className="text-[11px] font-serif italic text-white/75 tracking-wider mt-0.5">
                  Frame {activePhotoIndex + 1} of {photos.length}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                onClick={() => setActivePhotoIndex(null)}
                className="p-2.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white bg-white/5 hover:bg-[#C93A1E] text-white/70 hover:text-white transition-all duration-300 border border-white/10 backdrop-blur-md hover:scale-105 active:scale-95"
                aria-label="Close gallery"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Center Slider Frame */}
            <div className="relative flex items-center justify-center w-full max-w-4xl px-12 sm:px-4 my-auto" onClick={(e) => e.stopPropagation()}>
              {/* Left Control */}
              <button
                onClick={() => setActivePhotoIndex((prev) => (prev !== null ? (prev - 1 + photos.length) % photos.length : null))}
                className="absolute left-2 sm:-left-20 p-3 rounded-full bg-white/5 hover:bg-[#C93A1E] text-white/60 hover:text-white transition-all duration-300 z-50 border border-white/5 backdrop-blur-md hover:scale-115 active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Main Image Frame (Borderless Floating Card) */}
              <motion.div
                key={activePhotoIndex}
                initial={{ opacity: 0, scale: 0.97, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -15 }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className="relative rounded-2xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/10 bg-black/50 select-none"
              >
                <img
                  src={photos[activePhotoIndex].url}
                  alt={photos[activePhotoIndex].alt}
                  className="max-w-[80vw] max-h-[52vh] sm:max-h-[58vh] object-contain rounded-2xl"
                />
              </motion.div>

              {/* Right Control */}
              <button
                onClick={() => setActivePhotoIndex((prev) => (prev !== null ? (prev + 1) % photos.length : null))}
                className="absolute right-2 sm:-right-20 p-3 rounded-full bg-white/5 hover:bg-[#C93A1E] text-white/60 hover:text-white transition-all duration-300 z-50 border border-white/5 backdrop-blur-md hover:scale-115 active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Bottom Row: Horizontal Scrollable Thumbnails Strip */}
            <div 
              className="w-full max-w-[90vw] overflow-x-auto py-2 z-50 flex gap-2 justify-start sm:justify-center scrollbar-none select-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex gap-2 mx-auto px-4">
                {photos.map((photo, i) => (
                  <button
                    key={photo.id}
                    onClick={() => setActivePhotoIndex(i)}
                    aria-label={`View photo ${i + 1}: ${photo.alt}`}
                    aria-current={i === activePhotoIndex ? 'true' : undefined}
                    className={`relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      i === activePhotoIndex
                        ? 'border-[#C93A1E] scale-110 opacity-100 shadow-md shadow-[#FF5733]/10'
                        : 'border-white/10 opacity-40 hover:opacity-80'
                    }`}
                  >
                    <img src={photo.url} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
