
import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  Briefcase, 
  Clock, 
  MapPin, 
  Search, 
  Unlock, 
  Lock, 
  ChevronRight, 
  ChevronLeft,
  Copy,
  ClipboardCheck,
  Package
} from 'lucide-react';
import { IncidentReportData } from '../types';

const INITIAL_DATA: IncidentReportData = {
  detectingOfficerRole: 'AVSO',
  customJobRole: '',
  detectingOfficerName: '',
  detectingOfficerPass: '',
  detectionTime: '',
  bagDescription: '',
  terminal: 'T1',
  sector: 'Arrival',
  area: 'Transit',
  exactSpot: '',
  avsoName: '',
  avsoPass: '',
  swabTime: '',
  bagStatus: 'unlocked',
  bagContents: '',
  xrayLocation: '',
  xrayAvsoName: '',
  xrayAvsoPass: '',
  xrayTime: '',
  xrayScanContents: '',
  ownerPresent: false,
  firNumber: '',
  numBags: '1',
  nietdPresent: false,
};

const ROLES = ['AVSO', 'CSO', 'APO', 'ICA', 'PSERV', 'CLEANER', 'SMARTE CARTE Staff', 'SATS', 'OTHERS'];
const TERMINALS = ['T1', 'T2', 'T3', 'T4', 'Jewel'];
const SECTORS = ['Arrival', 'Departure'];
const AREAS = ['Transit', 'Public'];

const IncidentReportGenerator: React.FC = () => {
  const [data, setData] = useState<IncidentReportData>(INITIAL_DATA);
  const [step, setStep] = useState(1);
  const [outputs, setOutputs] = useState({ report: '', fir: '' });
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedFir, setCopiedFir] = useState(false);

  const handleInputChange = (field: keyof IncidentReportData, value: any) => {
    let finalValue = value;
    // Auto uppercase for specific fields
    if (['detectingOfficerName', 'detectingOfficerPass', 'avsoName', 'avsoPass', 'xrayAvsoName', 'xrayAvsoPass', 'exactSpot', 'bagDescription', 'xrayLocation', 'customJobRole'].includes(field)) {
      finalValue = typeof value === 'string' ? value.toUpperCase() : value;
    }
    setData(prev => ({ ...prev, [field]: finalValue }));
  };

  const validateTime = (time: string) => /^\d{4}$/.test(time);

  const generateOutputs = () => {
    // Conditional location builder for Jewel
    const location = data.terminal === 'Jewel' 
      ? `Jewel – ${data.exactSpot}`
      : `${data.terminal} ${data.sector} ${data.area} – ${data.exactSpot}`;

    const detOfficerInfo = data.detectingOfficerRole === 'OTHERS' 
      ? `${data.detectingOfficerName} (${data.customJobRole}/${data.detectingOfficerPass})`
      : `${data.detectingOfficerName} (${data.detectingOfficerRole}/${data.detectingOfficerPass})`;

    const avsoInfo = `${data.avsoName} (${data.avsoPass})`;
    const ownerText = data.ownerPresent ? 'Present' : 'Not Present';
    
    // Incident Report Logic
    let report = `Upon arrival at the scene, all electronics were turned off, and a reasonable cordon was established. BWC was switched on and recording. ELIST was conducted.\n\n`;
    report += `At ${data.detectionTime}, ${detOfficerInfo} reported the detection of ${data.bagDescription} at ${location}.\n\n`;
    report += `At ${data.swabTime}, ${avsoInfo} conducted a swab test. The results were Negative.\n\n`;

    if (data.bagStatus === 'unlocked') {
      const items = data.bagContents.split('\n').filter(i => i.trim()).map(i => `• ${i.trim()}`).join('\n');
      report += `The bag was then opened in the presence of the AVSO and was found to contain the following items:\n${items}\n\n`;
      report += `No incriminating items were found.\n`;
    } else {
      const xrayAvsoInfo = `${data.xrayAvsoName} (${data.xrayAvsoPass})`;
      const items = data.xrayScanContents.split('\n').filter(i => i.trim()).map(i => `• ${i.trim()}`).join('\n');
      report += `Said bag(s) were Locked.\nThe bag(s) were brought to ${data.xrayLocation}.\n\n`;
      report += `At ${data.xrayTime}, ${xrayAvsoInfo} screened the bag(s) through X-ray.\nThe scan revealed the following content:\n${items}\n\n`;
      report += `Nothing incriminating was found.\n`;
    }

    report += `The owner was ${ownerText} at the scene.\nThe bag was subsequently handed over to the AVSO.`;

    // Return FIR Logic
    const fir = `RETURN FIR\n\nFIR No: P/${data.firNumber}\nCase of: ${data.numBags} Unattended Bag\nSwab Result: Negative\nAction Taken: Handed over to AVSO.\nOwner at Scene: ${data.ownerPresent ? 'Yes' : 'No'}\nNIETD at Scene: ${data.nietdPresent ? 'Yes' : 'No'}`;

    setOutputs({ report, fir });
    setStep(5);
  };

  const copyToClipboard = (text: string, type: 'report' | 'fir') => {
    navigator.clipboard.writeText(text);
    if (type === 'report') {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } else {
      setCopiedFir(true);
      setTimeout(() => setCopiedFir(false), 2000);
    }
  };

  const isStepValid = () => {
    if (step === 1) return data.detectingOfficerName && data.detectingOfficerPass && (data.detectingOfficerRole !== 'OTHERS' || data.customJobRole);
    if (step === 2) return validateTime(data.detectionTime) && data.bagDescription && data.exactSpot;
    if (step === 3) return data.avsoName && data.avsoPass && validateTime(data.swabTime);
    if (step === 4) {
      if (!data.firNumber) return false;
      if (data.bagStatus === 'unlocked') return data.bagContents.trim().length > 0;
      return data.xrayLocation && data.xrayAvsoName && data.xrayAvsoPass && validateTime(data.xrayTime) && data.xrayScanContents.trim().length > 0;
    }
    return true;
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            UB FIR Helper
          </h2>
          <p className="text-slate-500 text-sm">UB FIR & Returns Helper</p>
        </div>
        <button 
          onClick={() => {
            if (confirm("Reset all fields?")) {
              setData(INITIAL_DATA);
              setStep(1);
            }
          }} 
          className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-slate-100 rounded-full"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Progress Stepper */}
      <div className="flex items-center justify-between px-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex flex-col items-center gap-2 flex-1 relative">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm z-10 transition-all duration-300 ${
              step > s ? 'bg-green-500 text-white' : 
              step === s ? 'bg-indigo-600 text-white shadow-lg ring-4 ring-indigo-100' : 
              'bg-slate-200 text-slate-400'
            }`}>
              {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
            </div>
            {s < 5 && (
              <div className={`absolute left-1/2 w-full h-0.5 top-4 -z-0 ${step > s ? 'bg-green-500' : 'bg-slate-200'}`} />
            )}
            <span className={`text-[10px] font-bold uppercase tracking-wider ${step === s ? 'text-indigo-600' : 'text-slate-400'}`}>
              {s === 1 ? 'Officer' : s === 2 ? 'Context' : s === 3 ? 'Swab' : s === 4 ? 'Status' : 'Output'}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden min-h-[500px] flex flex-col mt-4">
        {/* Step 1: Detecting Officer */}
        {step === 1 && (
          <div className="p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-indigo-50 p-4 rounded-2xl flex gap-3 border border-indigo-100">
              <Briefcase className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              <p className="text-sm text-indigo-700 font-medium">Capture details of the officer who first detected the item.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Detecting Officer Job Role</label>
                <select 
                  value={data.detectingOfficerRole} 
                  onChange={(e) => handleInputChange('detectingOfficerRole', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700"
                >
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              
              {data.detectingOfficerRole === 'OTHERS' && (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">Custom Job Role</label>
                  <input 
                    type="text" 
                    placeholder="E.g. CONTRACTOR"
                    value={data.customJobRole} 
                    onChange={(e) => handleInputChange('customJobRole', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Officer Name</label>
                <input 
                  type="text" 
                  placeholder="FULL NAME"
                  value={data.detectingOfficerName} 
                  onChange={(e) => handleInputChange('detectingOfficerName', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Pass Number</label>
                <input 
                  type="text" 
                  placeholder="E.G. 12345"
                  value={data.detectingOfficerPass} 
                  onChange={(e) => handleInputChange('detectingOfficerPass', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Detection Time & Location */}
        {step === 2 && (
          <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Time of Detection (24hr)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    maxLength={4} 
                    placeholder="e.g. 0712"
                    value={data.detectionTime} 
                    onChange={(e) => handleInputChange('detectionTime', e.target.value.replace(/\D/g, ''))}
                    className={`w-full p-3 pl-10 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono ${data.detectionTime && !validateTime(data.detectionTime) ? 'border-red-300' : 'border-slate-200'}`}
                  />
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
                {data.detectionTime && !validateTime(data.detectionTime) && <p className="text-[10px] text-red-500 font-bold">Must be 4 digits</p>}
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Number & Description of Bag</label>
                <input 
                  type="text" 
                  placeholder="e.g. 01 Silver Suitcase"
                  value={data.bagDescription} 
                  onChange={(e) => handleInputChange('bagDescription', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                />
              </div>

              <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Terminal</label>
                  <select 
                    value={data.terminal} 
                    onChange={(e) => handleInputChange('terminal', e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                  >
                    {TERMINALS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                
                {data.terminal !== 'Jewel' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sector</label>
                      <select 
                        value={data.sector} 
                        onChange={(e) => handleInputChange('sector', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                      >
                        {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Area</label>
                      <select 
                        value={data.area} 
                        onChange={(e) => handleInputChange('area', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                      >
                        {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </>
                )}
                
                <div className="space-y-2 flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exact Spot</label>
                  <input 
                    type="text" 
                    placeholder="Opposite GHR C1"
                    value={data.exactSpot} 
                    onChange={(e) => handleInputChange('exactSpot', e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 uppercase"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Swab Test */}
        {step === 3 && (
          <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">AVSO Full Name</label>
                <input 
                  type="text" 
                  value={data.avsoName} 
                  onChange={(e) => handleInputChange('avsoName', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">AVSO Pass Number</label>
                <input 
                  type="text" 
                  value={data.avsoPass} 
                  onChange={(e) => handleInputChange('avsoPass', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Time of Swab (24hr)</label>
                <input 
                  type="text" 
                  maxLength={4}
                  placeholder="e.g. 0730"
                  value={data.swabTime} 
                  onChange={(e) => handleInputChange('swabTime', e.target.value.replace(/\D/g, ''))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Swab Result</label>
                <div className="w-full p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Negative (Fixed)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Bag Status & Final Details */}
        {step === 4 && (
          <div className="p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 overflow-y-auto">
            <div className="space-y-4">
              <label className="text-sm font-bold text-slate-600">Bag Status</label>
              <div className="flex gap-4">
                <button 
                  onClick={() => handleInputChange('bagStatus', 'unlocked')}
                  className={`flex-1 p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${data.bagStatus === 'unlocked' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                >
                  <Unlock className="w-6 h-6" />
                  <span className="font-bold">Unlocked</span>
                </button>
                <button 
                  onClick={() => handleInputChange('bagStatus', 'locked')}
                  className={`flex-1 p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${data.bagStatus === 'locked' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                >
                  <Lock className="w-6 h-6" />
                  <span className="font-bold">Locked</span>
                </button>
              </div>
            </div>

            {data.bagStatus === 'unlocked' ? (
              <div className="space-y-2 animate-in fade-in duration-300">
                <label className="text-sm font-bold text-slate-600">Bag Contents (One item per line)</label>
                <textarea 
                  rows={4}
                  value={data.bagContents} 
                  onChange={(e) => handleInputChange('bagContents', e.target.value)}
                  placeholder="Item 1&#10;Item 2&#10;Item 3"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm font-medium"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">X-ray Location</label>
                  <input 
                    type="text" 
                    value={data.xrayLocation} 
                    onChange={(e) => handleInputChange('xrayLocation', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">X-ray Time (24hr)</label>
                  <input 
                    type="text" 
                    maxLength={4}
                    value={data.xrayTime} 
                    onChange={(e) => handleInputChange('xrayTime', e.target.value.replace(/\D/g, ''))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">X-ray AVSO Name</label>
                  <input 
                    type="text" 
                    value={data.xrayAvsoName} 
                    onChange={(e) => handleInputChange('xrayAvsoName', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">X-ray AVSO Pass</label>
                  <input 
                    type="text" 
                    value={data.xrayAvsoPass} 
                    onChange={(e) => handleInputChange('xrayAvsoPass', e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-slate-600">X-ray Scan Contents (One item per line)</label>
                  <textarea 
                    rows={3}
                    value={data.xrayScanContents} 
                    onChange={(e) => handleInputChange('xrayScanContents', e.target.value)}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-sm font-medium"
                  />
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">FIR Number</label>
                <div className="flex items-center">
                  <span className="bg-slate-200 px-3 py-3 rounded-l-xl text-slate-500 font-bold border border-slate-200 border-r-0">P/</span>
                  <input 
                    type="text" 
                    placeholder="12345"
                    value={data.firNumber} 
                    onChange={(e) => handleInputChange('firNumber', e.target.value.replace(/\D/g, ''))}
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-r-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">Number of Bags</label>
                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                    <button 
                      key={n} 
                      onClick={() => handleInputChange('numBags', n.toString())}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${data.numBags === n.toString() ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                      {n}
                    </button>
                  ))}
                  <input 
                    type="text" 
                    placeholder="+"
                    maxLength={2}
                    className="w-8 h-8 rounded-lg text-xs font-bold text-center bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none border border-slate-200"
                    onChange={(e) => handleInputChange('numBags', e.target.value)}
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${data.ownerPresent ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white group-hover:border-indigo-400'}`}>
                    {data.ownerPresent && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={data.ownerPresent} 
                    onChange={(e) => handleInputChange('ownerPresent', e.target.checked)}
                  />
                  <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">Owner at Scene</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${data.nietdPresent ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white group-hover:border-indigo-400'}`}>
                    {data.nietdPresent && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={data.nietdPresent} 
                    onChange={(e) => handleInputChange('nietdPresent', e.target.checked)}
                  />
                  <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600">NIETD at Scene</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Generated Outputs */}
        {step === 5 && (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Incident Report Output
                </h3>
                <button 
                  onClick={() => copyToClipboard(outputs.report, 'report')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${copiedReport ? 'bg-green-100 text-green-600' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg active:scale-95'}`}
                >
                  {copiedReport ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedReport ? 'COPIED' : 'COPY INCIDENT REPORT'}
                </button>
              </div>
              <div className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-inner text-sm whitespace-pre-wrap leading-relaxed mono text-slate-700 max-h-64 overflow-y-auto">
                {outputs.report}
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Package className="w-4 h-4" /> Return FIR Message
                </h3>
                <button 
                  onClick={() => copyToClipboard(outputs.fir, 'fir')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${copiedFir ? 'bg-green-100 text-green-600' : 'bg-slate-800 text-white hover:bg-slate-900 shadow-lg active:scale-95'}`}
                >
                  {copiedFir ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedFir ? 'COPIED' : 'COPY FIR MESSAGE'}
                </button>
              </div>
              <div className="w-full p-6 bg-indigo-50/50 border border-indigo-100 rounded-2xl shadow-inner text-sm whitespace-pre-wrap leading-relaxed mono text-indigo-900 font-medium">
                {outputs.fir}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons Footer */}
        <div className="mt-auto p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button 
            onClick={() => setStep(prev => prev - 1)}
            disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-500 hover:bg-slate-200'}`}
          >
            <ChevronLeft className="w-5 h-5" /> Back
          </button>
          
          {step < 4 ? (
            <button 
              onClick={() => setStep(prev => prev + 1)}
              disabled={!isStepValid()}
              className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-xl hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:shadow-none hover:translate-x-1"
            >
              Continue <ChevronRight className="w-5 h-5" />
            </button>
          ) : step === 4 ? (
            <button 
              onClick={generateOutputs}
              disabled={!isStepValid()}
              className="flex items-center gap-2 px-10 py-3 bg-green-600 text-white rounded-xl font-bold shadow-xl hover:bg-green-700 transition-all disabled:opacity-50 disabled:shadow-none scale-105"
            >
              Generate Submission <CheckCircle2 className="w-5 h-5" />
            </button>
          ) : (
            <button 
              onClick={() => setStep(1)}
              className="flex items-center gap-2 px-8 py-3 bg-slate-800 text-white rounded-xl font-bold shadow-xl hover:bg-slate-900 transition-all"
            >
              Start New Entry <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex gap-4">
        <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0" />
        <div className="space-y-1">
          <h4 className="text-amber-800 font-bold text-xs uppercase tracking-widest">Protocol Notice</h4>
          <p className="text-amber-700 text-xs leading-relaxed">
            Time fields (Detection, Swab, X-ray) require exactly 4 digits. FIR numbers must exclude "P/". All descriptive and name fields auto-format to UPPERCASE.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IncidentReportGenerator;
