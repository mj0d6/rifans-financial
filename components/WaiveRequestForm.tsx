import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Trash2, ArrowRight, CheckCircle, AlertCircle, Lock, Calendar, Hash, ShieldCheck, FileText, QrCode, Download, Share2 } from 'lucide-react';
import { Button } from './Shared';
import Footer from './Footer';

interface WaiveRequestFormProps {
  onClose: () => void;
}

const REGION_CITIES: Record<string, string[]> = {
  "الرياض": ["الرياض","الدرعية","الخرج","الدوادمي","المجمعة","القويعية","وادي الدواسر","الزلفي","شقراء","حوطة بني تميم","الأفلاج","السليل","ضرما","المزاحمية"],
  "مكة المكرمة": ["مكة المكرمة","جدة","الطائف","رابغ","خليص","الليث","القنفذة","العرضيات","الكامل"],
  "المدينة": ["المدينة المنورة","ينبع","العلا","بدر","الحناكية","خيبر"],
  "القصيم": ["بريدة","عنيزة","الرس","البكيرية","البدائع","المذنب","عيون الجواء","رياض الخبراء"],
  "الشرقية": ["الدمام","الخبر","الظهران","القطيف","الأحساء","الجبيل","الخفجي","حفر الباطن","بقيق","رأس تنورة"],
  "عسير": ["أبها","خميس مشيط","بيشة","محايل عسير","النماص","رجال ألمع"],
  "تبوك": ["تبوك","الوجه","ضباء","تيماء","أملج","حقل"],
  "حائل": ["حائل","بقعاء","الغزالة","الشنان"],
  "الحدود الشمالية": ["عرعر","رفحاء","طريف","العويقلية"],
  "جازان": ["جيزان","صبيا","أبو عريش","صامطة","بيش","الدرب"],
  "نجران": ["نجران","شرورة","حبونا","بدر الجنوب"],
  "الباحة": ["الباحة","بلجرشي","المندق","المخواة"],
  "الجوف": ["سكاكا","القريات","دومة الجندل","طبرجل"]
};

const BANKS = [
  "البنك الأهلي السعودي (SNB)", "مصرف الراجحي", "بنك الرياض", 
  "البنك السعودي البريطاني (ساب)", "البنك السعودي الفرنسي", "بنك البلاد", 
  "بنك الجزيرة", "بنك الإنماء", "بنك الخليج الدولي - السعودية", "جهة تمويلية أخرى"
];

const MODAL_CONTENT = {
  auth: {
    title: "تفويض ريفانس المالية",
    body: `أفوض أنا الموقع أدناه شركة ريفانس المالية، أو من يمثلها، بتمثيلي أمام الجهات التمويلية والبنوك وشركات التمويل في المملكة العربية السعودية.
    
    ويشمل هذا التفويض:
    1. الاستعلام عن سجلي الائتماني والاطلاع على التزاماتي المالية القائمة.
    2. تقديم طلبات الإعفاء، إعادة الجدولة، أو التسوية نيابة عني.
    3. تزويد الجهات التمويلية بالمستندات والتقارير الطبية أو الوظيفية اللازمة لدعم الطلب.
    4. استلام ما يخصني من قرارات أو خطابات أو مستندات صادرة من الجهات التمويلية في هذا الشأن.
    
    يعتبر هذا التفويض سارياً ومقتصراً على الغرض المذكور أعلاه لإنهاء إجراءات المعالجة المالية.`
  },
  terms: {
    title: "الشروط والأحكام",
    body: `1. صحة البيانات: يقر العميل بأن جميع البيانات والمستندات المرفقة صحيحة وحديثة، ويتحمل المسؤولية القانونية الكاملة في حال ثبوت خلاف ذلك.
    
    2. طبيعة الخدمة: تقوم ريفانس المالية بدور الاستشاري والوسيط لترتيب الملف وتقديمه للجهات التمويلية، ولا تضمن قبول طلب الإعفاء حيث يخضع ذلك لسياسات الجهة التمويلية والأنظمة المعمول بها.
    
    3. الخصوصية: تلتزم ريفانس بالحفاظ على سرية بيانات العميل ومستنداته وعدم مشاركتها إلا مع الجهات ذات العلاقة بمعالجة الطلب.
    
    4. التواصل: يوافق العميل على التواصل معه عبر الهاتف أو الواتساب لاستكمال النواقص أو إبلاغه بالمستجدات.`
  }
};

const WaiveRequestForm: React.FC<WaiveRequestFormProps> = ({ onClose }) => {
  const [requestId, setRequestId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<{fullName: string, nationalId: string, mobile: string} | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const [region, setRegion] = useState('');
  const [products, setProducts] = useState([{ id: 1, type: '', amount: '' }]);
  const [documents, setDocuments] = useState([{ id: 1, type: '', file: null }]);
  const [totalAmount, setTotalAmount] = useState(0);

  // Modal State
  const [activeModal, setActiveModal] = useState<'auth' | 'terms' | null>(null);

  // Signature logic
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    // Generate Request ID
    const now = new Date();
    const dd = String(now.getDate()).padStart(2,'0');
    const mm = String(now.getMonth()+1).padStart(2,'0');
    const yy = String(now.getFullYear()).slice(-2);
    const rand = Math.floor(100 + Math.random()*900);
    setRequestId(`RF-${dd}${mm}${yy}-${rand}`);
  }, []);

  useEffect(() => {
    // Calculate total
    const total = products.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
    setTotalAmount(total);
  }, [products]);

  // Signature Canvas Handling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#22042C';
    }

    const resizeCanvas = () => {
       const parent = canvas.parentElement;
       if(parent) {
         canvas.width = parent.clientWidth;
         canvas.height = 130;
         if (ctx) {
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#22042C';
         }
       }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    setHasSignature(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    e.preventDefault(); // Prevent scrolling on touch
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!hasSignature) {
      alert('يرجى التوقيع في المربع المخصص قبل الإرسال.');
      return;
    }

    setIsSubmitting(true);
    
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    // Capture data for success card
    const fName = formData.get('firstName') as string;
    const mName = formData.get('middleName') as string;
    const lName = formData.get('lastName') as string;
    const nId = formData.get('nationalId') as string;
    const mobile = formData.get('mobile') as string;

    setSubmittedData({
        fullName: `${fName} ${mName} ${lName}`,
        nationalId: nId,
        mobile: mobile
    });

    // Add Signature
    if (canvasRef.current) {
        formData.append('signatureData', canvasRef.current.toDataURL());
    }
    // Add Products Total
    formData.append('productsTotal', totalAmount.toString());

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });
      
      if (response.ok) {
        setIsSuccess(true);
      } else {
        alert("حدث خطأ أثناء الإرسال، يرجى المحاولة لاحقاً.");
      }
    } catch (error) {
      console.error(error);
      alert("حدث خطأ في الاتصال.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadCard = async () => {
    if (!cardRef.current) return;
    // Check if html2canvas is loaded
    if ((window as any).html2canvas) {
      try {
        const canvas = await (window as any).html2canvas(cardRef.current, {
          scale: 3, // High resolution
          backgroundColor: null,
          useCORS: true,
          logging: false
        });
        const link = document.createElement('a');
        link.download = `Waive_Card_${requestId}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
      } catch (err) {
        console.error("Card generation failed", err);
        alert("تعذر حفظ البطاقة، يرجى المحاولة لاحقاً.");
      }
    } else {
      alert("جاري تحميل المكتبات، يرجى الانتظار قليلاً...");
    }
  };

  const addProduct = () => setProducts([...products, { id: Date.now(), type: '', amount: '' }]);
  const removeProduct = (id: number) => setProducts(products.filter(p => p.id !== id));
  const updateProduct = (id: number, field: 'type' | 'amount', value: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const addDocument = () => setDocuments([...documents, { id: Date.now(), type: '', file: null }]);
  const removeDocument = (id: number) => setDocuments(documents.filter(d => d.id !== id));

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,#3B0E49_0%,#140019_55%,#050008_100%)] overflow-y-auto">
        <div className="bg-white rounded-[22px] border border-[#C7A969]/60 shadow-[0_0_25px_rgba(0,0,0,0.3)] p-6 sm:p-8 max-w-[820px] w-full text-center animate-in zoom-in duration-300 relative my-auto">
            
            {/* Success Icon */}
            <div className="w-[72px] h-[72px] rounded-full bg-[conic-gradient(#C7A969,#f5e3b5,#C7A969)] flex items-center justify-center mx-auto mb-3 shadow-lg">
                <div className="w-[52px] h-[52px] rounded-full bg-white flex items-center justify-center">
                    <CheckCircle className="text-green-600" size={32} />
                </div>
            </div>

            <h1 className="text-[20px] font-extrabold text-[#22042C] mb-1">تم استلام طلبك بنجاح</h1>
            <p className="text-[13px] text-[#7A7288] mb-6">شكرًا لثقتك في <b className="text-[#22042C]">ريفانس المالية</b></p>

            {/* Card Wrapper */}
            <div className="flex justify-center mb-6">
                <div ref={cardRef} className="relative w-full max-w-[520px] aspect-[85.6/54] rounded-[22px] p-5 overflow-hidden border border-[#C7A969]/45 shadow-[0_14px_30px_rgba(0,0,0,0.45)] text-[#C7A969] flex flex-col justify-between select-none"
                     style={{ background: 'linear-gradient(135deg, #2a0637, #120019)' }}>
                    
                    {/* Pattern Overlay */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none z-0" 
                         style={{ 
                             backgroundImage: `
                                 repeating-linear-gradient(135deg, #C7A969 0, #C7A969 1px, transparent 1px, transparent 9px),
                                 radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1.6px)
                             `,
                             backgroundSize: '220px 220px, 18px 18px'
                         }}>
                    </div>

                    {/* Card Content Container */}
                    <div className="relative z-10 flex flex-col h-full justify-between">
                        {/* Card Header - Logo Removed */}
                        <div className="flex justify-between items-center w-full">
                             <div className="flex items-center gap-3">
                                 <div className="text-right leading-none">
                                     <div className="text-[14px] font-black text-[#C7A969] tracking-widest">RIFANIS</div>
                                     <div className="text-[14px] font-black text-[#C7A969] tracking-widest">FINANCIAL</div>
                                 </div>
                             </div>
                             <div className="text-[11px] font-black px-3 py-1.5 rounded-full border border-[#C7A969]/55 bg-black/20 backdrop-blur-md text-[#C7A969]">
                                 بطاقة طلب إعفاء
                             </div>
                        </div>

                        {/* Card Info (Right Aligned) */}
                        <div className="flex flex-col gap-2.5 mt-auto w-full text-right">
                             <div className="flex items-center gap-2 border-b border-[#C7A969]/10 pb-1">
                                <span className="text-[11px] text-[#C7A969]/80 font-medium min-w-[70px]">الاسم:</span>
                                <span className="text-[13px] font-black text-white truncate">{submittedData?.fullName}</span>
                             </div>
                             <div className="flex items-center gap-2 border-b border-[#C7A969]/10 pb-1">
                                <span className="text-[11px] text-[#C7A969]/80 font-medium min-w-[70px]">رقم الهوية:</span>
                                <span className="text-[13px] font-black text-white font-mono tracking-wider">{submittedData?.nationalId}</span>
                             </div>
                             <div className="flex items-center gap-2 border-b border-[#C7A969]/10 pb-1">
                                <span className="text-[11px] text-[#C7A969]/80 font-medium min-w-[70px]">رقم الطلب:</span>
                                <span className="text-[14px] font-black text-[#C7A969] font-mono tracking-widest">{requestId}</span>
                             </div>
                             <div className="flex items-center gap-2 border-b border-[#C7A969]/10 pb-1">
                                <span className="text-[11px] text-[#C7A969]/80 font-medium min-w-[70px]">رقم الجوال:</span>
                                <span className="text-[13px] font-black text-white font-mono dir-ltr">{submittedData?.mobile}</span>
                             </div>
                             <div className="flex items-center gap-2">
                                <span className="text-[11px] text-[#C7A969]/80 font-medium min-w-[70px]">تاريخ الطلب:</span>
                                <span className="text-[13px] font-black text-white font-mono">{new Date().toLocaleDateString('en-GB')}</span>
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-3 max-w-[520px] mx-auto">
                <Button onClick={handleDownloadCard} variant="outline" className="w-full gap-2 border-[#C7A969] text-[#C7A969] hover:bg-[#FFFBF2] h-11 text-[13px]">
                    <Download size={18} />
                    <span>حفظ البطاقة كصورة</span>
                </Button>

                <Button onClick={onClose} className="w-full bg-[#C7A969] text-[#22042C] font-bold shadow-lg hover:shadow-xl hover:bg-[#b5965a] border-none h-11 text-[13px]">
                    العودة للرئيسية
                </Button>
            </div>

        </div>
      </div>
    );
  }

  return (
    <>
    <div className="fixed inset-0 z-[100] bg-[#F5F4FA] overflow-y-auto overflow-x-hidden animate-in slide-in-from-bottom duration-300">
      {/* Top Bar */}
      <div className="sticky top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gold/30 h-[60px] flex items-center justify-between px-4 z-50 shadow-sm">
        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 text-brand">
          <ArrowRight size={20} />
        </button>
        <span className="text-[14px] font-extrabold text-brand">نموذج طلب الإعفاء</span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="max-w-[980px] mx-auto px-4 py-6 pb-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-[16px] border border-gold/45 shadow-[0_18px_45px_rgba(0,0,0,0.06)] p-5 sm:p-8">
          
          {/* Hidden Web3Forms Inputs */}
          <input type="hidden" name="access_key" value="0932dd66-854a-41aa-8b0e-c372589bd60a" />
          <input type="hidden" name="from_name" value="موقع ريفانس المالية" />
          <input type="hidden" name="subject" value={`طلب إعفاء جديد - ${requestId}`} />
          <input type="hidden" name="requestId" value={requestId} />

          <div className="mb-6 border-b border-gray-100 pb-4">
             <h1 className="text-[20px] font-extrabold text-brand mb-3">بيانات الطلب الأساسية</h1>
             
             {/* Request ID Display - New Location */}
             <div className="inline-flex items-center gap-2 bg-[#FFFBF2] px-3 py-1.5 rounded-[10px] border border-gold/30 mb-2">
                <span className="text-[12px] text-muted font-bold">رقم الطلب:</span>
                <span className="text-[14px] font-mono font-bold text-brand tracking-wider">{requestId}</span>
             </div>

             <p className="text-[12px] text-muted mt-2">يرجى تعبئة جميع البيانات المطلوبة بدقة لضمان سرعة معالجة الطلب.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             {/* Name */}
             <div className="md:col-span-2">
               <label className="block text-[12px] font-bold text-brand mb-1.5">الاسم الثلاثي <span className="text-red-500">*</span></label>
               <div className="flex gap-2">
                 <input type="text" name="firstName" placeholder="الأول" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" />
                 <input type="text" name="middleName" placeholder="الأب" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" />
                 <input type="text" name="lastName" placeholder="العائلة" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" />
               </div>
             </div>
             
             {/* Age & ID */}
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">العمر <span className="text-red-500">*</span></label>
                <input type="number" name="age" min="18" max="100" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" placeholder="بالسنوات" />
             </div>
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">رقم الهوية <span className="text-red-500">*</span></label>
                <input type="number" name="nationalId" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" placeholder="10 أرقام" />
             </div>

             {/* Mobile & Job */}
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">رقم الجوال <span className="text-red-500">*</span></label>
                <input type="tel" name="mobile" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none" placeholder="05xxxxxxxx" />
             </div>
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">الحالة الوظيفية <span className="text-red-500">*</span></label>
                <select name="jobStatus" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none bg-white">
                  <option value="">اختر الحالة</option>
                  <option value="موظف حكومي">موظف حكومي</option>
                  <option value="موظف قطاع خاص">موظف قطاع خاص</option>
                  <option value="متقاعد">متقاعد</option>
                  <option value="لا يوجد عمل">لا يوجد عمل</option>
                </select>
             </div>

             {/* Region & City */}
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">المنطقة <span className="text-red-500">*</span></label>
                <select 
                   name="region" 
                   value={region} 
                   onChange={(e) => setRegion(e.target.value)}
                   required 
                   className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none bg-white"
                >
                  <option value="">اختر المنطقة</option>
                  {Object.keys(REGION_CITIES).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-[12px] font-bold text-brand mb-1.5">المدينة <span className="text-red-500">*</span></label>
                <select name="city" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none bg-white">
                  <option value="">اختر المدينة</option>
                  {region && REGION_CITIES[region]?.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
             </div>

             {/* Bank */}
             <div className="md:col-span-2">
                <label className="block text-[12px] font-bold text-brand mb-1.5">الجهة المالية <span className="text-red-500">*</span></label>
                <select name="bank" required className="w-full p-2.5 rounded-[12px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none bg-white">
                  <option value="">اختر البنك أو الجهة التمويلية</option>
                  {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
             </div>
          </div>

          {/* Products Section */}
          <div className="mt-8 mb-6 bg-gradient-to-b from-white to-[#FCFAF4] rounded-[16px] border border-gold/30 p-4 shadow-inner">
             <div className="flex justify-between items-center mb-3">
               <h3 className="text-[14px] font-bold text-brand">المنتجات التمويلية</h3>
               <button type="button" onClick={addProduct} className="flex items-center gap-1 text-[11px] text-brand bg-white border border-gold/40 px-3 py-1.5 rounded-full hover:bg-gold/10 transition-colors">
                 <Plus size={12} />
                 إضافة منتج
               </button>
             </div>
             
             <div className="space-y-3">
               {products.map((product, idx) => (
                 <div key={product.id} className="flex flex-wrap gap-2 items-end animate-in fade-in slide-in-from-right-2">
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-[10px] font-bold text-muted mb-1">نوع المنتج</label>
                      <select 
                        name={`productType_${idx}`}
                        required
                        value={product.type}
                        onChange={(e) => updateProduct(product.id, 'type', e.target.value)}
                        className="w-full p-2 rounded-[10px] border border-gold/20 text-[12px] bg-white"
                      >
                         <option value="">اختر النوع</option>
                         <option value="تمويل شخصي">تمويل شخصي</option>
                         <option value="تمويل عقاري">تمويل عقاري</option>
                         <option value="التمويل التأجيري">التمويل التأجيري</option>
                         <option value="بطاقة ائتمانية">بطاقة ائتمانية</option>
                      </select>
                    </div>
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-[10px] font-bold text-muted mb-1">المبلغ المتبقي</label>
                      <input 
                        type="number"
                        name={`productAmount_${idx}`}
                        required
                        value={product.amount}
                        onChange={(e) => updateProduct(product.id, 'amount', e.target.value)}
                        className="w-full p-2 rounded-[10px] border border-gold/20 text-[12px]" 
                        placeholder="0.00"
                      />
                    </div>
                    {products.length > 1 && (
                      <button type="button" onClick={() => removeProduct(product.id)} className="mb-1 p-2 text-red-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </button>
                    )}
                 </div>
               ))}
             </div>

             <div className="mt-4 pt-3 border-t border-gold/10 flex justify-between items-center">
                <span className="text-[12px] text-muted font-bold">المجموع الكلي:</span>
                <span className="text-[14px] font-extrabold text-brand tabular-nums">{totalAmount.toLocaleString()} ر.س</span>
             </div>
          </div>

          {/* Summary */}
          <div className="mb-6">
            <label className="block text-[12px] font-bold text-brand mb-1.5">ملخص الحالة (اختياري)</label>
            <textarea name="summary" className="w-full p-3 rounded-[14px] border border-gold/30 text-[13px] focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none min-h-[80px]" placeholder="اكتب نبذة مختصرة عن سبب طلب الإعفاء..."></textarea>
          </div>

          {/* Files */}
          <div className="mb-6">
             <div className="flex justify-between items-center mb-2">
               <label className="text-[12px] font-bold text-brand">المرفقات الداعمة</label>
               <button type="button" onClick={addDocument} className="text-[11px] text-gold underline hover:text-brand">
                 + إضافة مرفق
               </button>
             </div>
             <div className="space-y-2">
                {documents.map((doc, idx) => (
                   <div key={doc.id} className="flex gap-2 items-center">
                      <select name={`docType_${idx}`} className="w-1/3 p-2 rounded-[10px] border border-gold/20 text-[11px] bg-white">
                         <option value="تقرير طبي">تقرير طبي</option>
                         <option value="قرار اللجنة الطبية">قرار اللجنة الطبية</option>
                         <option value="قرار انهاء الخدمة">قرار انهاء الخدمة</option>
                         <option value="مشهد تقييم إعاقه">مشهد تقييم إعاقه</option>
                         <option value="مشهد الضمان الإجتماعي">مشهد الضمان الإجتماعي</option>
                         <option value="قرار طبي">قرار طبي</option>
                         <option value="مستند آخر">مستند آخر</option>
                      </select>
                      <input type="file" name={`docFile_${idx}`} className="flex-1 text-[11px] text-muted" />
                      {documents.length > 1 && (
                        <button type="button" onClick={() => removeDocument(doc.id)} className="text-red-400">
                          <Trash2 size={14} />
                        </button>
                      )}
                   </div>
                ))}
             </div>
          </div>

          {/* Consent */}
          <div className="mb-6 space-y-3 bg-[#F9F9F9] p-3 rounded-[12px] border border-gray-100">
             <label className="flex gap-2 items-start cursor-pointer">
                <input type="checkbox" required className="mt-1 accent-gold shrink-0" />
                <span className="text-[11px] text-brand leading-relaxed">
                  أوافق على <button type="button" onClick={(e) => { e.preventDefault(); setActiveModal('auth'); }} className="text-gold underline hover:text-brand mx-1 font-bold">تفويض ريفانس المالية</button> بالاطلاع على المستندات ودراسة الحالة ومتابعة الإجراءات مع الجهات التمويلية. <span className="text-red-500">*</span>
                </span>
             </label>
             <label className="flex gap-2 items-start cursor-pointer">
                <input type="checkbox" required className="mt-1 accent-gold shrink-0" />
                <span className="text-[11px] text-brand leading-relaxed">
                  أوافق على <button type="button" onClick={(e) => { e.preventDefault(); setActiveModal('terms'); }} className="text-gold underline hover:text-brand mx-1 font-bold">الشروط والأحكام</button>. <span className="text-red-500">*</span>
                </span>
             </label>
             <label className="flex gap-2 items-start cursor-pointer">
                <input type="checkbox" required className="mt-1 accent-gold shrink-0" />
                <span className="text-[11px] text-brand leading-relaxed">
                  أتعهد بصحة جميع البيانات المدخلة والمرفقات. <span className="text-red-500">*</span>
                </span>
             </label>
          </div>

          {/* Signature */}
          <div className="mb-8">
             <div className="flex justify-between items-end mb-1.5">
                <label className="text-[12px] font-bold text-brand">التوقيع الإلكتروني <span className="text-red-500">*</span></label>
                <button type="button" onClick={clearSignature} className="text-[10px] text-red-500 hover:underline">مسح التوقيع</button>
             </div>
             <div className="border border-gold/60 rounded-[12px] overflow-hidden bg-white shadow-inner touch-none h-[130px]">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-full cursor-crosshair"
                />
             </div>
             <p className="text-[10px] text-muted mt-1 text-center">يرجى التوقيع داخل المربع باستخدام الإصبع أو المؤشر</p>
          </div>

          {/* Submit Actions */}
          <div className="flex flex-col gap-3 pt-4 border-t border-gold/30">
             <div className="flex gap-3">
               <Button type="button" variant="ghost" onClick={onClose} className="flex-1">إلغاء</Button>
               <Button type="submit" disabled={isSubmitting} className="flex-[2] bg-gold-gradient text-brand font-bold shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed">
                 {isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
               </Button>
             </div>
          </div>

        </form>

        <Footer />
      </div>
    </div>

    {/* Content Modal (Terms / Auth) */}
    {activeModal && (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveModal(null)}
        />
        
        {/* Modal Card */}
        <div className="relative w-full max-w-lg bg-white rounded-[20px] shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
           {/* Header */}
           <div className="flex items-center justify-between p-4 border-b border-gray-100">
             <div className="flex items-center gap-2 text-brand">
               <FileText size={18} className="text-gold" />
               <h3 className="text-[16px] font-bold">{MODAL_CONTENT[activeModal].title}</h3>
             </div>
             <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors">
               <X size={18} className="text-muted" />
             </button>
           </div>
           
           {/* Content */}
           <div className="overflow-y-auto p-6 text-[13px] leading-7 text-gray-600 whitespace-pre-wrap">
             {MODAL_CONTENT[activeModal].body}
           </div>

           {/* Footer */}
           <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-[20px] flex justify-end">
             <Button onClick={() => setActiveModal(null)} className="px-6 h-9">
               إغلاق
             </Button>
           </div>
        </div>
      </div>
    )}
    </>
  );
};

export default WaiveRequestForm;