import { useState, useRef, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Image as ImageIcon, Sparkles, Copy, RefreshCw, AlertCircle, Github } from 'lucide-react';
import { generatePoetryFromImage } from './services/geminiService';
import { PoemResponse } from './types';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [poem, setPoem] = useState<PoemResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('UNSUPPORTED_FORMAT: Please upload an image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setMimeType(file.type);
        setPoem(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generatePoem = async () => {
    if (!image) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await generatePoetryFromImage(image, mimeType);
      setPoem(result);
    } catch (err) {
      setError('RESONANCE_FAILURE: Vision focus lost.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (poem) {
      const text = `${poem.title}\n\n${poem.poem}\n\nMood: ${poem.mood}`;
      navigator.clipboard.writeText(text);
    }
  };

  const reset = () => {
    setImage(null);
    setPoem(null);
    setError(null);
  };

  return (
    <div className="h-screen bg-lab-bg text-lab-text font-sans flex flex-col overflow-hidden">
      {/* Header Bar */}
      <header className="h-16 border-b border-lab-border flex items-center justify-between px-8 bg-lab-panel shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-lab-accent rounded-sm flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-black" />
          </div>
          <h1 className="text-xl lab-title">Verse_Lens.lab</h1>
        </div>
        <div className="flex items-center space-x-6">
          <div className="lab-label">Status: <span className={isLoading ? "text-orange-400 animate-pulse" : "text-lab-accent"}>{isLoading ? "Processing..." : "System Ready"}</span></div>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="lab-button flex items-center gap-2"
          >
            <Github className="w-4 h-4" />
            Connect GitHub
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="w-64 border-r border-lab-border p-6 flex flex-col space-y-8 bg-lab-panel shrink-0 overflow-y-auto">
          <section>
            <h3 className="lab-label mb-4">01 // Parameters</h3>
            <div className="space-y-4">
              <div className="group">
                <label className="block text-[11px] mb-1 text-gray-400 uppercase">Input Stream</label>
                <div className="w-full bg-[#1A1A1A] border border-lab-border p-2 text-xs text-lab-accent font-mono truncate">
                  {image ? "ACTIVE_IMAGE_BUFFER" : "WAITING_FOR_SIGNAL"}
                </div>
              </div>
              <div className="group">
                <label className="block text-[11px] mb-1 text-gray-400 uppercase">Rhyme Density</label>
                <input type="range" className="w-full h-1.5 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-lab-accent" />
                <div className="flex justify-between text-[9px] text-[#555] mt-1 font-mono">
                  <span>LO_FREQ</span>
                  <span>HI_FREQ</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="lab-label mb-4">02 // Operations</h3>
            <div className="space-y-3">
              <button 
                disabled={!image || isLoading}
                onClick={generatePoem}
                className="w-full py-3 bg-lab-accent text-black font-black text-xs uppercase italic hover:bg-white transition-all disabled:opacity-20 flex items-center justify-center gap-2"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isLoading ? "Running Sequence" : "Initialize Transmutation"}
              </button>
              
              <button 
                disabled={!image}
                onClick={reset}
                className="w-full py-2 border border-lab-border text-xs text-lab-muted hover:text-white hover:border-white transition-all uppercase font-bold"
              >
                Flush Buffer
              </button>
            </div>
          </section>

          <div className="mt-auto space-y-4 pt-4 border-t border-lab-border">
             <div className="p-3 bg-[#111] border border-dashed border-lab-border">
                <p className="text-[10px] text-lab-muted italic leading-tight">
                  <span className="text-lab-accent block font-bold mb-1">PROMPT_INJECTOR</span>
                  v4.12.0 core initialized. Deep visual resonance ready.
                </p>
             </div>
          </div>
        </aside>

        {/* Viewport Grid */}
        <section className="flex-1 grid grid-cols-2 bg-black overflow-hidden relative">
          {/* Left: Source Image */}
          <div className="relative border-r border-lab-border flex flex-col bg-[#080808]">
            <div className="absolute top-4 left-4 z-10 bg-black/80 px-2 py-1 text-[9px] text-lab-accent border border-lab-accent font-mono">SOURCE_IMAGE</div>
            <div className="flex-1 flex items-center justify-center p-12 overflow-hidden">
              <div 
                className={`w-full h-full border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center cursor-pointer relative group ${
                  image ? "border-transparent" : "border-lab-border hover:border-lab-accent bg-black/40"
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                {image ? (
                  <img src={image} alt="Buffer" className="max-w-full max-h-full object-contain shadow-[0_0_50px_rgba(0,255,65,0.1)]" />
                ) : (
                  <>
                    <div className="w-12 h-12 bg-[#222] rounded-full mb-4 flex items-center justify-center group-hover:bg-lab-accent transition-colors">
                      <Upload className="w-5 h-5 text-white group-hover:text-black" />
                    </div>
                    <span className="text-[11px] text-[#555] uppercase font-mono group-hover:text-lab-accent transition-colors">Drop assets here</span>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileChange}
                />
              </div>
            </div>
            {image && (
               <div className="h-10 border-t border-lab-border flex items-center px-4 justify-between bg-lab-panel shrink-0">
                  <span className="text-[9px] text-[#444] font-mono">MIME: {mimeType.toUpperCase()}</span>
                  <span className="text-[9px] text-[#444] font-mono tracking-widest uppercase">Buffer_Ready</span>
               </div>
            )}
          </div>

          {/* Right: Poetry Output */}
          <div className="relative flex flex-col bg-[#050505] overflow-hidden">
            <div className="absolute top-4 left-4 z-10 bg-black/80 px-2 py-1 text-[9px] text-lab-accent border border-lab-accent font-mono">GENERATED_CODE</div>
            <div className="flex-1 p-8 pt-16 overflow-y-auto">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center font-mono"
                  >
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="w-12 h-12 border-2 border-lab-accent border-t-transparent rounded-full mb-6"
                    />
                    <p className="text-lab-accent animate-pulse tracking-widest text-xs uppercase underline underline-offset-4">Analyzing visual frequency...</p>
                    <div className="mt-4 flex gap-1">
                      {[1,2,3,4].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ height: [8, 20, 8] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1 bg-lab-accent"
                        />
                      ))}
                    </div>
                  </motion.div>
                ) : poem ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="font-mono text-lab-accent/90"
                  >
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-lab-border">
                      <div className="lab-label text-lab-accent/60">OUT // {poem.mood.toUpperCase()}</div>
                      <button 
                        onClick={copyToClipboard}
                        className="text-[10px] hover:text-white border border-lab-border px-2 py-1 flex items-center gap-1 transition-all"
                      >
                        <Copy className="w-3 h-3" />
                        COPY_BUFFER
                      </button>
                    </div>
                    
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold text-white tracking-tighter uppercase italic">{poem.title}</h2>
                      <div className="text-[13px] leading-relaxed whitespace-pre-wrap font-mono prose-invert">
                        {poem.poem.split('\n').map((line, i) => (
                          <div key={i} className="flex gap-4 group">
                            <span className="text-[#333] shrink-0 w-6">0{i + 1}</span>
                            <span className="group-hover:text-white transition-colors">{line}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : error ? (
                  <div className="h-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-rose-900/30">
                    <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
                    <p className="text-rose-500 font-mono text-sm mb-4 uppercase tracking-tighter">{error}</p>
                    <button onClick={generatePoem} className="lab-button !bg-rose-500 !text-black">Retry_Stream</button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 filter grayscale">
                    <Sparkles className="w-16 h-16 mb-6" />
                    <span className="text-xs uppercase tracking-widest font-mono">Awaiting generated sequence</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
            {poem && (
              <div className="h-12 border-t border-lab-border flex items-center px-4 justify-between bg-lab-panel shrink-0">
                 <span className="text-[10px] text-[#444] font-mono uppercase tracking-widest">Atmosphere: {poem.mood}</span>
                 <span className="text-[10px] text-lab-accent font-mono font-bold">SEQUENCE_UNLOCKED</span>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer Bar */}
      <footer className="h-10 border-t border-lab-border bg-lab-panel flex items-center px-8 text-[10px] font-mono text-[#555] space-x-12 shrink-0">
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-lab-accent mr-2 shadow-[0_0_8px_rgba(0,255,65,0.5)]"></div> 
          SERVER: GEMINI_FLASH_AUTO
        </div>
        <div>LATENCY: 0.4s</div>
        <div className="hidden md:block">VERSION: 4.12.0-STABLE</div>
        <div className="ml-auto italic opacity-50">Built for High-Performance Creators</div>
      </footer>
    </div>
  );
}
