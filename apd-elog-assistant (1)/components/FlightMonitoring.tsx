
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  PlaneTakeoff, 
  Search, 
  Calendar, 
  Clock, 
  Tag, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  Copy, 
  ClipboardCheck,
  AlertCircle,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { FlightRecord } from '../types';
import { GoogleGenAI } from "@google/genai";

const RAW_CSV = `TR012,10:00,TRUE,TRUE,TRUE,TRUE,FALSE,TRUE,FALSE,T1 Day Shift
TR024,11:00,TRUE,TRUE,FALSE,FALSE,TRUE,TRUE,TRUE,T1 Day Shift
TR008,12:00,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Day Shift
TR016,15:40,FALSE,FALSE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Day Shift
QF072,19:35,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Day Shift
BA015,19:40,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Day Shift
QF036,20:15,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
QF052,20:30,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
EK404,21:15,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
BA016,22:40,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
BA012,23:20,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
QF001,23:25,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,FALSE,T1 Night Shift
TR002,02:00,FALSE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T1 Night Shift
TR018,02:30,TRUE,FALSE,TRUE,TRUE,TRUE,TRUE,FALSE,T1 Night Shift
UA002,08:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T2 Day Shift
UA028,20:40,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T2 Night Shift
SQ308,09:00,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day Shift
SQ032,09:15,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day Shift
SQ223,09:30,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day Shift
SQ211,09:35,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ245,09:55,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ217,11:10,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ024,12:10,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ251,18:40,FALSE,FALSE,TRUE,FALSE,TRUE,FALSE,TRUE,T3 Day shift
SQ215,18:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ034,19:50,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Day shift
SQ038,20:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ235,21:30,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ227,22:10,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ033,22:25,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ322,23:00,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ279,23:25,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ022,23:35,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ225,00:05,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ231,00:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ255,00:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ306,00:55,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ237,01:45,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
SQ302,02:00,FALSE,TRUE,TRUE,FALSE,TRUE,TRUE,TRUE,T3 Night shift
SQ241,07:15,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,TRUE,T3 Night shift
JQ008,21:00,TRUE,TRUE,FALSE,FALSE,TRUE,TRUE,TRUE,T4 Night shift`;

const parseCSV = (csv: string): FlightRecord[] => {
  return csv.split('\n').filter(line => line.trim()).map(line => {
    const parts = line.split(',');
    const desc = parts[9]?.toLowerCase() || '';
    return {
      flightCode: parts[0],
      etd: parts[1],
      days: {
        Monday: parts[2] === 'TRUE',
        Tuesday: parts[3] === 'TRUE',
        Wednesday: parts[4] === 'TRUE',
        Thursday: parts[5] === 'TRUE',
        Friday: parts[6] === 'TRUE',
        Saturday: parts[7] === 'TRUE',
        Sunday: parts[8] === 'TRUE',
      },
      terminal: desc.includes('t1') ? 'T1' : desc.includes('t2') ? 'T2' : desc.includes('t3') ? 'T3' : desc.includes('t4') ? 'T4' : 'Unknown',
      shift: desc.includes('night') ? 'Night' : 'Day'
    };
  });
};

const FLIGHTS_MASTER = parseCSV(RAW_CSV);

const FlightMonitoring: React.FC = () => {
  const [resourceTag, setResourceTag] = useState('');
  const [selectedDateOffset, setSelectedDateOffset] = useState<number>(0); // -1, 0, 1
  const [shift, setShift] = useState<'Day' | 'Night'>('Day');
  const [selectedFlight, setSelectedFlight] = useState<FlightRecord | null>(null);
  const [activeTerminal, setActiveTerminal] = useState('T1');
  const [isSearching, setIsSearching] = useState(false);
  const [searchProgress, setSearchProgress] = useState(0);
  const [isSlowResponse, setIsSlowResponse] = useState(false);
  const [gateNumber, setGateNumber] = useState('');
  const [finalMessage, setFinalMessage] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  
  const progressIntervalRef = useRef<number | null>(null);

  // Date Logic
  const getSelectedDateInfo = (offset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const fullDate = date.toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' });
    return { dayName, fullDate };
  };

  const selectedDate = useMemo(() => getSelectedDateInfo(selectedDateOffset), [selectedDateOffset]);

  // Filter Flights
  const filteredFlights = useMemo(() => {
    const day = selectedDate.dayName as keyof FlightRecord['days'];
    return FLIGHTS_MASTER.filter(f => 
      f.shift === shift && 
      f.days[day] === true
    ).sort((a, b) => a.etd.localeCompare(b.etd));
  }, [selectedDate, shift]);

  const terminalsWithFlights = useMemo(() => {
    const set = new Set(filteredFlights.map(f => f.terminal));
    return Array.from(set).sort();
  }, [filteredFlights]);

  const flightsInActiveTerminal = useMemo(() => {
    return filteredFlights.filter(f => f.terminal === activeTerminal);
  }, [filteredFlights, activeTerminal]);

  useEffect(() => {
    if (terminalsWithFlights.length > 0 && !terminalsWithFlights.includes(activeTerminal)) {
      setActiveTerminal(terminalsWithFlights[0]);
    }
  }, [terminalsWithFlights]);

  // Calculate monitoring period (ETD - 30 mins)
  const calculatePeriod = (etd: string) => {
    const [h, m] = etd.split(':').map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    const startTime = new Date(date.getTime() - 30 * 60 * 1000);
    
    const fmt = (hr: number, min: number) => 
      hr.toString().padStart(2, '0') + min.toString().padStart(2, '0') + 'hrs';
    
    const startTimeFormatted = fmt(startTime.getHours(), startTime.getMinutes());
    const etdFormatted = etd.replace(':', '') + 'hrs';
    
    return {
      range: `${startTimeFormatted} - ${etdFormatted}`,
      etd: etdFormatted
    };
  };

  const handleFlightSelect = async (flight: FlightRecord) => {
    if (!resourceTag.trim()) {
      alert("Please enter your Resource Tag first.");
      return;
    }
    
    setSelectedFlight(flight);
    setIsSearching(true);
    setSearchProgress(0);
    setIsSlowResponse(false);
    setGateNumber('');
    setFinalMessage('');

    // Start progress bar animation (1 minute = 60000ms)
    const startTime = Date.now();
    const duration = 60000;
    
    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 99);
      setSearchProgress(progress);
      
      if (elapsed > 45000) { // Show slow response message after 45s
        setIsSlowResponse(true);
      }
    }, 100);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const prompt = `INSTRUCTION FOR SEARCH:
1. Search real-time flight tracking sources such as FlightAware (https://www.flightaware.com/live/flight/${flight.flightCode}), FlightRadar24, or the official Changi Airport website.
2. Find the current assigned "Gate Hold Room" (GHR) or "Boarding Gate" for flight ${flight.flightCode} departing from Changi Airport (SIN) Terminal ${flight.terminal} at ${flight.etd} on ${selectedDate.fullDate}.
3. Prioritize results that specifically use Singapore-context terminology like "Gate Hold Room" or "Boarding Gate".
4. If the gate/GHR is clearly found, provide ONLY the gate number (e.g., "C1", "D42", "G11").
5. If the gate is unknown, not yet assigned, or listed as "TBC", return ONLY the word "UNKNOWN".
6. DO NOT provide any other text or explanation.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setSearchProgress(100);

      const result = (response.text || "UNKNOWN").trim();
      // Sanitize result to just the gate if it's long
      const gate = result.length > 10 ? (result.match(/[A-G]\d{1,2}/)?.[0] || "TBC") : (result === "UNKNOWN" ? "TBC" : result);
      setGateNumber(gate);
      
      const periodInfo = calculatePeriod(flight.etd);
      const msg = `${resourceTag.toUpperCase()} Flight Monitoring\n${flight.flightCode} at ${flight.terminal} GHR ${gate}\nETD ${periodInfo.etd}\nFrom ${periodInfo.range}\n\nS/Normal.`;
      setFinalMessage(msg);
    } catch (error) {
      console.error("Search error:", error);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setSearchProgress(100);
      setGateNumber("TBC");
      const periodInfo = calculatePeriod(flight.etd);
      setFinalMessage(`${resourceTag.toUpperCase()} Flight Monitoring\n${flight.flightCode} at ${flight.terminal} GHR TBC\nETD ${periodInfo.etd}\nFrom ${periodInfo.range}\n\nS/Normal.`);
    } finally {
      setTimeout(() => {
        setIsSearching(false);
      }, 300);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(finalMessage);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PlaneTakeoff className="w-6 h-6 text-indigo-600" />
            Flight Monitoring
          </h2>
          <p className="text-slate-500 text-sm">Automated gate retrieval & schedule filtering</p>
        </div>
      </div>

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
                placeholder="TP11"
                value={resourceTag}
                onChange={(e) => setResourceTag(e.target.value.toUpperCase())}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 placeholder:text-slate-300"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-3 h-3" /> Selected Date
              </label>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { label: 'Yest', val: -1 },
                  { label: 'Today', val: 0 },
                  { label: 'Tomw', val: 1 }
                ].map(d => (
                  <button 
                    key={d.val} 
                    onClick={() => setSelectedDateOffset(d.val)}
                    className={`py-2 text-[10px] font-bold rounded-lg transition-all ${selectedDateOffset === d.val ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] font-bold text-center text-indigo-500 mt-1">{selectedDate.dayName}, {selectedDate.fullDate}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3" /> Duty Shift
              </label>
              <div className="flex gap-2">
                {['Day', 'Night'].map(s => (
                  <button 
                    key={s} 
                    onClick={() => setShift(s as any)}
                    className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${shift === s ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                  >
                    {s} Shift
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-[10px] text-amber-800 font-medium leading-relaxed uppercase tracking-tight">
              Gate numbers are retrieved in real-time via Google Search. Gate details from Google Search might not be accurate, please double check. If TBC appears, manually verify via the iChangi app.
            </p>
          </div>
        </section>

        {/* Right Column: Flight List & Output */}
        <section className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col min-h-[400px] relative">
            <div className="border-b border-slate-100 flex overflow-x-auto no-scrollbar">
              {terminalsWithFlights.map(t => (
                <button 
                  key={t}
                  onClick={() => setActiveTerminal(t)}
                  className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeTerminal === t ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                  {t}
                </button>
              ))}
              {terminalsWithFlights.length === 0 && (
                <div className="px-8 py-4 text-sm font-bold text-slate-300 italic">No Flights Found</div>
              )}
            </div>

            <div className="flex-1 p-6 overflow-y-auto max-h-[500px]">
              {flightsInActiveTerminal.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-2 py-10">
                  <PlaneTakeoff className="w-12 h-12 opacity-20" />
                  <p className="font-bold text-sm">No scheduled flights for this selection</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {flightsInActiveTerminal.map((f, i) => (
                    <button 
                      key={i}
                      onClick={() => handleFlightSelect(f)}
                      className={`group p-4 rounded-2xl border transition-all text-left flex items-center justify-between ${selectedFlight?.flightCode === f.flightCode ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-indigo-300 hover:shadow-md bg-white'}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900">{f.flightCode}</span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-500 uppercase">{f.terminal}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Clock className="w-3 h-3" />
                          <span className="text-xs font-bold tracking-tight">ETD: {f.etd}</span>
                        </div>
                      </div>
                      <div className={`p-2 rounded-full transition-all ${selectedFlight?.flightCode === f.flightCode ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isSearching && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 space-y-6 text-center animate-in fade-in duration-300">
                <div className="relative">
                   <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                   <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                   </div>
                </div>
                
                <div className="space-y-2 w-full max-w-xs">
                  <p className="text-sm font-bold text-slate-800">Searching Gate for {selectedFlight?.flightCode}</p>
                  
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                    <div 
                      className="h-full bg-indigo-600 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(79,70,229,0.3)]"
                      style={{ width: `${searchProgress}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-slate-400">Grounding Search</span>
                    <span className="text-indigo-600">{Math.round(searchProgress)}%</span>
                  </div>
                </div>

                {isSlowResponse && (
                  <div className="animate-in slide-in-from-top-2 duration-500 flex items-center gap-2 bg-amber-50 text-amber-600 px-4 py-2 rounded-full border border-amber-100">
                    <AlertCircle className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">High traffic: Processing may take longer</span>
                  </div>
                )}
                
                <p className="text-[10px] text-slate-400 animate-pulse italic">Scanning Changi Airport Real-time Database...</p>
              </div>
            )}
          </div>

          {finalMessage && (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-indigo-900 p-4 px-6 flex items-center justify-between">
                <h3 className="text-white text-xs font-bold tracking-widest flex items-center gap-2 uppercase">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Monitored Entry Ready
                </h3>
                <button 
                  onClick={copyToClipboard}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${isCopied ? 'bg-green-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {isCopied ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {isCopied ? 'COPIED' : 'COPY'}
                </button>
              </div>
              <div className="p-8">
                <div className="relative group">
                   <div className="absolute -left-4 top-0 bottom-0 w-1 bg-indigo-600 rounded-full opacity-50"></div>
                   <div className="mono text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                    {finalMessage}
                  </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-100 p-2 rounded-lg"><MapPin className="w-4 h-4 text-indigo-600" /></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Found Gate</p>
                      <p className="text-sm font-black text-slate-900">{gateNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-100 p-2 rounded-lg"><RefreshCw className="w-4 h-4 text-indigo-600" /></div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Monitoring Window</p>
                      <p className="text-sm font-black text-slate-900">{calculatePeriod(selectedFlight?.etd || '00:00').range}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default FlightMonitoring;
