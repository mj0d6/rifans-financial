import React, { useState, useEffect } from 'react';
import { Section } from './Shared';
import { ArrowLeft, Volume2, VolumeX, Clock } from 'lucide-react';
import WaiveRequestForm from './WaiveRequestForm';

type WaiveType = 'medical';

interface WaiveContent {
  title: string;
  label: string;
  body: string;
  list: string[];
}

const waiveData: Record<WaiveType, WaiveContent> = {
  medical: {
    title: "الإعفاء بسبب العجز الكلي وعدم اللياقة الطبية للعمل",
    label: "من دراسة التقارير الطبية حتى استلام قرار الإعفاء",
    body: "نساعدك في ترتيب ملف طلب الإعفاء نتيجة عجز طبي أو مرض مزمن، من خلال جمع التقارير الطبية المعتمدة، ومستندات إنهاء الخدمة أو ضعف القدرة على العمل، ثم رفع طلب متكامل للجهة التمويلية وفق الضوابط المعمول بها لديها.",
    list: [
      "مراجعة التقارير الطبية والتأكد من صدورها من جهات معتمدة.",
      "جمع مستندات إنهاء الخدمة أو انخفاض الدخل بشكل واضح.",
      "صياغة خطاب طلب الإعفاء بشكل مهني وإنساني.",
      "متابعة الطلب مع الجهة التمويلية حتى استلام النتيجة."
    ]
  }
};

const WaiveServices: React.FC = () => {
  const [activeType, setActiveType] = useState<WaiveType>('medical');
  const [showForm, setShowForm] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  
  // Countdown State
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Target Date: 2026/01/05
    const targetDate = new Date('2026-01-05T00:00:00').getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Section id="rf-waive">
        
        {/* Initiative Countdown with Dark Purple Background */}
        <div className="bg-[#2e0b4a] bg-gradient-to-br from-[#3B0E49] to-[#22042C] rounded-[24px] p-6 text-white text-center mb-6 shadow-lg border border-gold/30 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#C7A969 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <h3 className="relative z-10 text-[13px] md:text-[15px] font-bold text-gold mb-4 leading-relaxed max-w-2xl mx-auto">
                مبادرة ريفانس المالية لتقديم طلبات الإعفاء من جميع المنتجات التمويلية لدى البنوك والمصارف للعملاء العاجزين طبياً بموجب تقارير طبية صادرة من جهات رسمية
            </h3>

            <div className="relative z-10 flex flex-wrap justify-center items-center gap-4 sm:gap-8 dir-ltr mb-2">
                
                {/* Days */}
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 backdrop-blur-md rounded-[16px] border border-white/20 flex items-center justify-center shadow-lg">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">{timeLeft.days}</span>
                    </div>
                    <span className="text-[11px] text-gold mt-2 font-medium">يوم</span>
                </div>

                <span className="text-2xl font-bold text-gold/50 -mt-6">:</span>

                {/* Hours */}
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 backdrop-blur-md rounded-[16px] border border-white/20 flex items-center justify-center shadow-lg">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">{String(timeLeft.hours).padStart(2, '0')}</span>
                    </div>
                    <span className="text-[11px] text-gray-300 mt-2 font-medium">ساعة</span>
                </div>

                <span className="text-2xl font-bold text-gold/50 -mt-6">:</span>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 backdrop-blur-md rounded-[16px] border border-white/20 flex items-center justify-center shadow-lg">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white tabular-nums">{String(timeLeft.minutes).padStart(2, '0')}</span>
                    </div>
                    <span className="text-[11px] text-gray-300 mt-2 font-medium">دقيقة</span>
                </div>

                <span className="text-2xl font-bold text-gold/50 -mt-6 hidden sm:inline">:</span>

                {/* Seconds */}
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 backdrop-blur-md rounded-[16px] border border-white/20 flex items-center justify-center shadow-lg relative overflow-hidden">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-gold tabular-nums relative z-10">{String(timeLeft.seconds).padStart(2, '0')}</span>
                        {/* Pulse Effect inside seconds */}
                        <div className="absolute inset-0 bg-gold/20 animate-pulse"></div>
                    </div>
                    <span className="text-[11px] text-gray-300 mt-2 font-medium">ثانية</span>
                </div>
            </div>
            
            <div className="relative z-10 mt-4 inline-flex items-center gap-2 bg-black/30 px-4 py-1.5 rounded-full border border-white/10">
                <Clock size={14} className="text-gold" />
                <span className="text-[11px] text-gray-200">نهاية فترة المبادرة: 2026/01/05</span>
            </div>
        </div>

        {/* Intro Video */}
        <div className="relative w-full rounded-[24px] overflow-hidden mb-6 border border-gold/30 shadow-lg bg-black aspect-video group">
           <video
             autoPlay
             muted={isMuted}
             loop
             playsInline
             className="w-full h-full object-cover"
           >
             <source src="https://j.top4top.io/m_3635n3th80.mp4" type="video/mp4" />
           </video>
           
           {/* Custom Mute Control */}
           <button 
             onClick={() => setIsMuted(!isMuted)}
             className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/60 transition-colors shadow-sm"
             aria-label={isMuted ? "تشغيل الصوت" : "كتم الصوت"}
           >
             {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
           </button>
        </div>

        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#3B0E49] to-[#22042C] p-[18px] text-white shadow-[0_20px_45px_rgba(0,0,0,0.28)] mb-6">
          {/* Decorative Circle */}
          <div className="absolute -top-[90px] -left-[40px] w-[250px] h-[250px] rounded-full bg-[radial-gradient(circle_at_15%_0%,rgba(199,169,105,0.78),transparent_65%)] opacity-70 pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-black/25 rounded-full px-3 py-1.5 text-[11px] mb-2 backdrop-blur-sm border border-white/10">
              <span className="w-[9px] h-[9px] rounded-full bg-gold shadow-[0_0_0_4px_rgba(199,169,105,0.28)] block" />
              <span>حلول إعفاء إنسانية متوافقة مع الأنظمة</span>
            </div>

            <h1 className="text-[22px] font-extrabold mb-1">خدمات الإعفاء</h1>
            <p className="text-[13px] leading-relaxed opacity-90 mb-3 max-w-[780px]">
              نقدّم دعمًا متكاملاً لطلبات الإعفاء من الالتزامات التمويلية في حالات العجز الطبي، مع تنظيم ملف الطلب والتواصل مع الجهات التمويلية حتى صدور القرار.
            </p>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-2.5 py-1 rounded-full bg-black/25 border border-white/35 backdrop-blur-md">إعفاء تمويلي بسبب عجز طبي</span>
            </div>
          </div>
        </div>

        {/* Selector Section */}
        <div className="mb-4">
          <h3 className="text-[15px] font-extrabold text-brand-soft text-right mb-1">خدمات الإعفاء المتاحة:</h3>
          <p className="text-[12px] text-muted text-right mb-3">اختر الخدمة لقراءة التفاصيل، ثم قدّم طلبك عبر نموذج خدمات الإعفاء الموحد.</p>
          
          <div className="flex gap-3 overflow-x-auto pb-4 pt-2 -mx-1 px-1 scrollbar-default">
            {/* Medical Card */}
            <div 
              onClick={() => setActiveType('medical')}
              className={`w-full rounded-[18px] p-3.5 cursor-pointer flex flex-col gap-1.5 transition-all duration-300 border
                ${activeType === 'medical' 
                  ? 'bg-white border-gold shadow-[0_18px_40px_rgba(199,169,105,0.32)] -translate-y-1' 
                  : 'bg-gradient-to-br from-[#FFFDF7] to-[#FBF6EB] border-gold/75 shadow-[0_12px_30px_rgba(199,169,105,0.18)] hover:bg-white'
                }`}
            >
              <div className="text-[22px]">🩺</div>
              <div className="text-[14px] font-extrabold text-brand">الإعفاء بسبب العجز الكلي وعدم اللياقة الطبية للعمل</div>
              <div className="text-[12px] text-muted leading-tight">تنظيم ملفك الطبي والوظيفي ورفعه للجهات التمويلية.</div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-gold/55 text-brand-soft">تقارير طبية</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-gold/55 text-brand-soft">إنهاء خدمة</span>
              </div>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="bg-white rounded-[22px] border border-gold/70 shadow-[0_18px_45px_rgba(0,0,0,0.08)] p-4 animate-in fade-in duration-300">
          <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
            <h2 className="text-[18px] font-extrabold text-brand">{waiveData[activeType].title}</h2>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#FFF8EA] border border-gold/65 text-brand-soft">
              {waiveData[activeType].label}
            </span>
          </div>
          
          <p className="text-[13px] leading-7 text-brand mb-3">
            {waiveData[activeType].body}
          </p>

          <ul className="list-disc list-inside space-y-1 text-[12px] text-brand pr-2 mb-4 marker:text-gold">
            {waiveData[activeType].list.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 mt-4">
            <div className="flex-1 min-w-[140px]">
              <button 
                onClick={() => setShowForm(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient text-brand font-bold text-[13px] py-2.5 px-4 shadow-md hover:scale-[1.02] active:scale-95 transition-transform"
              >
                <span>تقدّم بطلب إعفاء</span>
                <ArrowLeft size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Target Audience */}
        <div className="mt-5 p-4 rounded-[20px] bg-white/90 border border-gold/55 shadow-sm">
          <h4 className="text-[13px] font-extrabold text-brand-soft mb-1.5">لمن صُممت خدمات الإعفاء؟</h4>
          <p className="text-[12px] text-muted leading-relaxed mb-2">
            لكل عميل متعثر ماليًا بسبب عجز طبي موثق وفقاً للأنظمة والسياسات المعمول بها لدى البنوك وشركات التمويل.
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-[#F5F0FF] border border-brand/10 text-[11px] text-brand-soft">عملاء منتهي خدمتهم لعجز طبي</span>
            <span className="px-2.5 py-1 rounded-full bg-[#F5F0FF] border border-brand/10 text-[11px] text-brand-soft">عملاء لديهم تقارير طبية تثبت عدم القدرة على العمل</span>
          </div>
        </div>

        <div className="mt-6 pt-3 border-t border-gold/40 text-[11px] text-muted text-center leading-relaxed">
          * لا تضمن ريفانس نتيجة الإعفاء، لكنها تضمن تنظيم الطلب ومتابعته وفق أفضل الممارسات النظامية والإنسانية، وبحسب ما تقرره الجهات التمويلية المختصة.
        </div>
      </Section>

      {/* Render Form Overlay */}
      {showForm && <WaiveRequestForm onClose={() => setShowForm(false)} />}
    </>
  );
};

export default WaiveServices;