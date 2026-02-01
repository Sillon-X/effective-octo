
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Store, 
  Clock, 
  Tag, 
  MapPin, 
  Copy, 
  ClipboardCheck, 
  Trash2, 
  RefreshCw,
  Info,
  Sparkles
} from 'lucide-react';

const SHOP_LISTS: Record<string, string[]> = {
  "T1": [
    "Chow Tai Fook", "Hermes", "Gucci", "Longchamp", "Pedro", "Michael Kors", "Saint Laurent",
    "Omega", "Dior", "Prada", "Balenciaga", "Swarovski", "Tory Burch", "Tiffany & Co.", "Burberry"
  ],
  "T2": [
    "Pazzion", "Max Mara", "Lacoste", "Longchamp", "MCM", "Michael Kors", "Montblanc", "Pandora",
    "Polo Ralph Lauren", "Hermes", "Fila Kids", "Ted Baker", "Tory Burch", "Samsonite", "Burberry"
  ],
  "T3": [
    "Hugo Boss", "Furla", "Gucci", "Hermes", "Longchamp", "Louis Vuitton", "Lululemon",
    "Prada", "Rolex", "Bulgari", "Swarovski", "Tiffany & Co.", "Charles & Keith"
  ],
  "T4": [
    "Charles & Keith", "Acme de la vie", "Fila", "iStudio", "Pazzion", "Metapod", "TWG", "Salomon", "Bengawan Solo", "Adidas Originals"
  ],
  "JEWEL": [
    "Fila", "Bath & Body Works", "Coach", "Kate Spade", "DJI", "Gucci", "Lovisa", "Challenger",
    "Pandora", "Furla", "Salomon", "Aldo", "Dyson", "Apple", "Muji"
  ]
};

const TERMINALS = ["T1", "T2", "T3", "T4", "JEWEL"];

const ShopVisits: React.FC = () => {
  const [resourceTag, setResourceTag] = useState('');
  const [terminal, setTerminal] = useState('T1');
  const [startTime, setStartTime] = useState('');
  const [travelGap, setTravelGap] = useState(5);
  const [shop1, setShop1] = useState('');
  const [shop2, setShop2] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // Helper to pick 2 random unique shops
  const rollShops = (term: string) => {
    const list = SHOP_LISTS[term];
    const shuffled = [...list].sort(() => 0.5 - Math.random());
    setShop1(shuffled[0]);
    setShop2(shuffled[1]);
  };

  // Roll shops on initial mount and terminal change
  useEffect(() => {
    rollShops(terminal);
  }, [terminal]);

  const formattedOutput = useMemo(() => {
    if (!resourceTag || !startTime || !shop1 || !shop2 || startTime.length !== 4) return '';

    const SHOP_DURATION = 10; // Fixed 10 minutes

    const formatTime = (timeStr: string) => timeStr.padStart(4, '0') + 'hrs';

    const addMinutes = (timeStr: string, mins: number) => {
      let hh = parseInt(timeStr.substring(0, 2));
      let mm = parseInt(timeStr.substring(2, 4));
      if (isNaN(hh) || isNaN(mm)) return '0000';
      
      mm += mins;
      while (mm >= 60) {
        mm -= 60;
        hh = (hh + 1) % 24;
      }
      return hh.toString().padStart(2, '0') + mm.toString().padStart(2, '0');
    };

    const s1Start = startTime;
    const s1End = addMinutes(s1Start, SHOP_DURATION);
    const s2Start = addMinutes(s1End, travelGap);
    const s2End = addMinutes(s2Start, SHOP_DURATION);

    return `${resourceTag.toUpperCase()} Shop Visits\n\n${terminal} ${shop1}\n${formatTime(s1Start)} - ${formatTime(s1End)}\n\n${terminal} ${shop2}\n${formatTime(s2Start)} - ${formatTime(s2End)}\n\nS/Normal`;
  }, [resourceTag, terminal, startTime, travelGap, shop1, shop2]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formattedOutput);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const clearAll = () => {
    setResourceTag('');
    setStartTime('');
    setTravelGap(5);
    rollShops(terminal);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Store className="w-6 h-6 text-indigo-600" />
            Shop Visits
          </h2>
          <p className="text-slate-500 text-sm">Automated Visit Log Generation</p>
        </div>
        <button onClick={clearAll} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest self-start md:self-auto">
          <Trash2 className="w-3.5 h-3.5" /> Reset Form
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Config */}
        <section className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Tag className="w-3 h-3" /> Resource Tag
              </label>
              <input 
                type="text" 
                placeholder="EP1"
                value={resourceTag}
                onChange={(e) => setResourceTag(e.target.value.toUpperCase())}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 placeholder:text-slate-300 uppercase"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin className="w-3 h-3" /> Terminal
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TERMINALS.map(t => (
                  <button 
                    key={t}
                    onClick={() => setTerminal(t)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${terminal === t ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3" /> Start Time (24hr)
              </label>
              <input 
                type="text" 
                maxLength={4}
                placeholder="e.g. 0613"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value.replace(/\D/g, ''))}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono font-bold text-slate-700"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <RefreshCw className="w-3 h-3" /> Transition Window
                </label>
                <span className="text-indigo-600 font-bold text-xs">{travelGap} mins</span>
              </div>
              <input 
                type="range" 
                min="3" 
                max="8" 
                step="1"
                value={travelGap}
                onChange={(e) => setTravelGap(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[8px] font-bold text-slate-300 uppercase tracking-tighter">
                <span>3 mins gap</span>
                <span>8 mins gap</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3 shadow-sm shadow-amber-100/50">
            <Info className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <div className="space-y-1">
              <p className="text-[10px] text-amber-800 font-bold uppercase tracking-tight">Shop Visit Protocol</p>
              <p className="text-[9px] text-amber-700/80 leading-relaxed font-medium">
                SHOP VISITS ARE FIXED AT 10 MINUTES EACH. SLIDER ADJUSTS THE TIME SPENT WALKING BETWEEN THE TWO SHOPS.
              </p>
            </div>
          </div>
        </section>

        {/* Center/Right Column: Selection & Output */}
        <section className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
            
            <div className="flex-1 w-full space-y-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Selected Shops for {terminal}</h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-black text-slate-900 tracking-tight">{shop1}</span>
                    <span className="text-slate-300 font-bold">&</span>
                    <span className="text-xl font-black text-slate-900 tracking-tight">{shop2}</span>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => rollShops(terminal)}
              className="flex items-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold transition-all hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-100 active:scale-95 group relative z-10 w-full md:w-auto justify-center"
            >
              <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
              <span className="text-[10px] uppercase tracking-widest">Random Roll Shops</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden min-h-[350px] flex flex-col">
            <div className="bg-indigo-900 p-4 px-6 flex items-center justify-between">
              <h3 className="text-white text-xs font-bold tracking-widest flex items-center gap-2 uppercase">
                <Clock className="w-4 h-4 text-indigo-400" /> Final Log Entry
              </h3>
              {formattedOutput && (
                <button 
                  onClick={copyToClipboard}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${isCopied ? 'bg-green-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {isCopied ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {isCopied ? 'COPIED' : 'COPY LOG'}
                </button>
              )}
            </div>
            
            <div className="flex-1 p-8 bg-slate-50/30">
              {formattedOutput ? (
                <div className="relative group">
                   <div className="absolute -left-4 top-0 bottom-0 w-1 bg-indigo-600 rounded-full opacity-50"></div>
                   <div className="mono text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                    {formattedOutput}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-3 py-10">
                  <Clock className="w-12 h-12 opacity-20" />
                  <div className="text-center max-w-[200px]">
                    <p className="font-bold text-sm text-slate-400">Log Generation Pending</p>
                    <p className="text-[10px] uppercase tracking-wider opacity-60 mt-1">Please enter your Resource Tag and valid Start Time (4 digits)</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ShopVisits;
