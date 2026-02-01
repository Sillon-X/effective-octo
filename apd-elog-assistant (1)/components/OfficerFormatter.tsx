
import React, { useState, useRef } from 'react';
import { Copy, ClipboardCheck, Trash2, ListOrdered, CheckCircle2, Upload, Loader2, Sparkles, X, Plus } from 'lucide-react';
import { GeminiAssistant, ImageFile } from '../services/geminiService';

interface UploadedImage {
  id: string;
  preview: string;
  type: string;
}

const OfficerFormatter: React.FC = () => {
  const [output, setOutput] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const assistantRef = useRef(new GeminiAssistant());

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages(prev => [...prev, {
            id: Math.random().toString(36).substr(2, 9),
            preview: reader.result as string,
            type: file.type
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
    if (e.target) e.target.value = '';
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const processBatchWithAI = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);
    try {
      const payload: ImageFile[] = images.map(img => ({
        data: img.preview,
        mimeType: img.type
      }));
      const result = await assistantRef.current.processImages(payload);
      setOutput(result);
      if (window.innerWidth < 1024) {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }
    } catch (error) {
      alert("Failed to process images. Please try clearer photos or individual uploads.");
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const clearAll = () => {
    setOutput('');
    setImages([]);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            Pace Check
            <span className="bg-indigo-100 text-indigo-600 text-[10px] px-2 py-1 rounded-md font-bold uppercase tracking-widest">Image Scan</span>
          </h1>
          <p className="text-slate-500 mt-1 text-xs">Consolidate officer datas into ELOG format</p>
        </div>
        <button onClick={clearAll} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest self-start md:self-auto">
          <Trash2 className="w-3.5 h-3.5" /> Clear Workspace
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="space-y-4">
          <div className="flex items-center h-8">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Upload className="w-3.5 h-3.5" /> Record Uploads
            </h2>
          </div>
          <div className="relative h-[300px] lg:h-[500px]">
            <div className="h-full flex flex-col gap-3">
              <div className="flex-1 border-2 border-dashed border-slate-200 rounded-3xl bg-white p-4 overflow-y-auto shadow-sm">
                {images.length === 0 ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="h-full flex flex-col items-center justify-center space-y-3 cursor-pointer group"
                  >
                    <div className="p-4 bg-slate-50 rounded-full group-hover:scale-110 transition-transform shadow-inner">
                      <Upload className="w-8 h-8 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                    <div className="text-center px-4">
                      <p className="font-bold text-slate-700 text-sm">Upload Records</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Select photo scans of officer lists</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
                    {images.map((img) => (
                      <div key={img.id} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                        <img src={img.preview} alt="Upload" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => removeImage(img.id)}
                          className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:border-indigo-400 hover:text-indigo-500 transition-all bg-slate-50 shadow-sm"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-[9px] font-bold mt-1">ADD</span>
                    </button>
                  </div>
                )}
              </div>
              {images.length > 0 && !isProcessing && (
                <button 
                  onClick={processBatchWithAI}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 flex items-center justify-center gap-2 transform transition-all active:scale-[0.98] uppercase tracking-widest text-[10px]"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate List ({images.length})
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
            </div>

            {isProcessing && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-3xl text-center px-6">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
                <h3 className="font-bold text-base text-slate-800 tracking-tight">AI Formatting...</h3>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">Gemini Vision Processing</p>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between h-8">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> ELOG Result
            </h2>
            {output && (
              <button 
                onClick={copyToClipboard} 
                className={`flex items-center gap-2 text-[10px] font-bold px-4 py-2 rounded-xl transition-all uppercase tracking-widest ${isCopied ? 'bg-green-500 text-white shadow-lg' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-md'}`}
              >
                {isCopied ? <ClipboardCheck className="w-3 h-3" /> : <Copy className="w-3 h-3" />} 
                {isCopied ? 'COPIED' : 'COPY'}
              </button>
            )}
          </div>
          <div className="w-full h-[350px] lg:h-[500px] p-6 bg-white border border-slate-200 rounded-3xl overflow-y-auto shadow-sm shadow-slate-100 mono text-xs leading-relaxed text-slate-700 whitespace-pre ring-1 ring-slate-100 ring-inset">
            {output || (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-3">
                <div className="bg-slate-50 p-4 rounded-full">
                  <ListOrdered className="w-8 h-8 text-slate-200" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-xs">Awaiting upload</p>
                  <p className="text-[10px] opacity-60">Result will appear here</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default OfficerFormatter;
