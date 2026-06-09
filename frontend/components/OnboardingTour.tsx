import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Sparkles, HelpCircle, ArrowRight, ArrowLeft, Play, X, Zap, 
  Share2, Users, Megaphone, PenTool, Calculator, CheckCircle2, TrendingUp, ShieldCheck
} from 'lucide-react';

export const OnboardingTour: React.FC = () => {
  const { language, setActiveTab } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showRoiCalc, setShowRoiCalc] = useState(false);

  // ROI Calculator states
  const [adBudget, setAdBudget] = useState(1000);
  const [designHours, setDesignHours] = useState(15);
  const [channelCount, setChannelCount] = useState(3);

  // Tour steps definition
  const tourSteps = [
    {
      titleEn: "Welcome to Zenith AI Marketing Platform 🚀",
      titleAr: "مرحباً بك في منصة Zenith للتسويق الذكي 🚀",
      descEn: "We understand that marketing platforms can feel overwhelming at first. That's why Zenith automates the heavy lifting. We connect your real feeds, launch high-yielding ads, and use autonomous AI agents to score and convert inbound leads on autopilot.",
      descAr: "نحن نتفهم أن المنصات التسويقية قد تبدو معقدة في البداية. لهذا السبب، تقوم Zenith بأتمتة كافة الأعمال الشاقة نيابة عنك. نقوم بربط قنواتك، وتدشين إعلانات عالية العائد، واستخدام وكلاء الذكاء الاصطناعي لتسجيل العملاء الواردين وتحويلهم تلقائياً.",
      icon: Sparkles,
      color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    },
    {
      titleEn: "Step 1: Connect Your Social Feeds 🔌",
      titleAr: "الخطوة 1: ربط وتفعيل قنواتك الاجتماعية 🔌",
      descEn: "To make Zenith work for you, first head over to the 'Connected Feeds' panel. By linking Facebook, Twitter, or Instagram, our AI instantly begins scraping target audience interest patterns and user comments.",
      descAr: "لكي تعمل منصة Zenith من أجلك، توجه أولاً إلى لوحة 'القنوات المتصلة'. من خلال ربط حسابات فيسبوك، أو تويتر، أو إنستغرام، يبدأ الذكاء الاصطناعي في جلب وتتبع اهتمامات جمهورك وإجابة تعليقاتهم فوراً.",
      icon: Share2,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      cta: {
        textEn: "Go to Feeds ➜",
        textAr: "اذهب لربط القنوات ➜",
        tab: "channels"
      }
    },
    {
      titleEn: "Step 2: Generate Smart Social Posts ✍️",
      titleAr: "الخطوة 2: صياغة منشورات ذكية غاية في الجاذبية ✍️",
      descEn: "No more writer's block. Drop your subject seed inside the 'Content Studio'. Powered by Gemini, the engine writes contextual briefs, creates images, and schedules engaging posts across all connected channels simultaneously.",
      descAr: "وداعاً لصعوبات الكتابة الإبداعية وصانعي المحتوى. ضع بذور موضوعك داخل 'استوديو المحتوى'. بفضل نماذج Gemini الذكية، يكتب النظام منشورات كاملة مع صور واقتراحات جدولة مبرمجة في ثوانٍ معدودة.",
      icon: PenTool,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      cta: {
        textEn: "Try Content Studio ➜",
        textAr: "جرب استوديو المحتوى ➜",
        tab: "content"
      }
    },
    {
      titleEn: "Step 3: Deploy Autopilot Ad Campaigns 📢",
      titleAr: "الخطوة 3: إطلاق حملات إعلانية تلقائية ذكية 📢",
      descEn: "Within the 'Ad Campaigns' hub, you can launch Google, Facebook, or Instagram ads with strict budget caps. Our background agent audits metrics every hour, and shifts allocation automatically to the highest CTR creatives.",
      descAr: "من خلال لوحة 'الحملات الإعلانية'، يمكنك إطلاق حملات ممولة في فيسبوك، جوجل أو إنستغرام مع وضع حدود صارمة للميزانية. يراقب وكيلنا الذكي الكفاءة على مدار الساعة ويحرك الميزانية إلى الإعلان الأنجح تلقائياً.",
      icon: Megaphone,
      color: "text-pink-400 bg-pink-500/10 border-pink-500/20",
      cta: {
        textEn: "Review Campaigns ➜",
        textAr: "مراجعة حملاتك الممولة ➜",
        tab: "campaigns"
      }
    },
    {
      titleEn: "Step 4: Score, Grade & Capture Hot Leads 👤",
      titleAr: "الخطوة 4: فرز وتقييم العملاء المحتملين وتتبعهم 👤",
      descEn: "Never waste precious hours tracing unqualified callers. The 'Leads Hub' applies an automated 0-100 score on every client based on their conversation urgency. It lists hot opportunities so you know exactly who to reply to first.",
      descAr: "لا تضيع الساعات الثمينة في ملاحقة متصلين غير مرشحين إطلاقاً. يقوم 'مركز العملاء' تلقائياً بفرز العملاء من 0 إلى 100 حسب مدى جدية طلباتهم ونية الشراء لديهم للتركيز على الصفقات الأكبر.",
      icon: Users,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      cta: {
        textEn: "Interact with Leads ➜",
        textAr: "افتح لوحة العملاء ➜",
        tab: "leads"
      }
    },
    {
      titleEn: "Step 5: Activate Your Autonomous Agent 🧠",
      titleAr: "الخطوة 5: تشغيل وتدشين الوكيل المستقل بالكامل 🧠",
      descEn: "Finally, the piece de resistance. The 'AI Agent Command' panel is where you hire your digital team. Set optimization instructions, click activate, and watch the agent resolve tasks, draft copy, and send performance diagnostics to your email.",
      descAr: "وأخيراً، جوهرة المنصة. لوحة 'وكيل الذكاء الاصطناعي' حيث يمكنك تدشين فريق عملك الرقمي. حدد توجيهاتك التسويقية، شغل الوكيل، وراقبه وهو ينجز المهام ويفحص الكفاءة ويرسل لك التنبيهات دورياً.",
      icon: Zap,
      color: "text-sky-400 bg-sky-500/10 border-sky-500/20",
      cta: {
        textEn: "Command the Agent ➜",
        textAr: "تحكم بوكيل الذكاء الاصطناعي ➜",
        tab: "agent"
      }
    }
  ];

  const handleNext = () => {
    if (currentStep < tourSteps.length) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsOpen(false);
      setCurrentStep(1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const currentStepData = tourSteps[currentStep - 1];
  const StepIcon = currentStepData.icon;

  // ROI Calculator core metrics
  const hoursSavedPerWeek = channelCount * 4 + Math.round(designHours * 0.7);
  const adSavings = Math.round(adBudget * 0.22);
  const rawDollarSavedVal = Math.round((hoursSavedPerWeek * 4 * 35) + adSavings);
  const leadsIncreasePercent = Math.round((channelCount * 12) + 25);

  return (
    <div className="space-y-6" id="welcome-onboarding-wrapper">
      
      {/* Onboarding Trigger Cards Widget Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Onboarding Quick Introduction Module (L-7/12) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg shadow-indigo-950/10">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
          
          <div className="space-y-2 relative z-10">
            <div className="flex items-center gap-2">
              <span className="p-1 bg-indigo-500/10 rounded-lg text-indigo-400">
                <HelpCircle className="w-4 h-4 animate-[bounce_1.5s_infinite]" />
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                {language === 'ar' 
                  ? 'أول مرة هنا؟ خذ جولة سريعة تفاعلية بالمنصة 🚀' 
                  : 'New to Zenith AI? Take our 2-Minute Interactive Walkthrough! 🚀'}
              </h3>
            </div>
            <p className="text-xs text-slate-350 max-w-xl leading-relaxed">
              {language === 'ar'
                ? 'تعرف بالتفصيل كيف يعمل النظام، من أتمتة الإعلانات الممولة ومسار فرز العملاء بالذكاء الاصطناعي إلى تشغيل وكيلك المستقل في ثوانٍ.'
                : 'Learn how to synchronize social networks, configure campaign spending parameters, write posts in the Content Studio, and qualify cold leads.'}
            </p>
          </div>

          <div className="flex flex-row md:flex-col gap-2 relative z-10 shrink-0 w-full md:w-auto">
            <button
              onClick={() => {
                setIsOpen(true);
                setCurrentStep(1);
              }}
              className="flex-1 md:flex-initial px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0 shadow-lg shadow-indigo-600/15"
            >
              <Play className="w-3 h-3 fill-white text-white" />
              <span>{language === 'ar' ? 'ابدأ الدليل وتجول بالمنصة' : 'Start Guided Tour'}</span>
            </button>

            <button
              onClick={() => setShowRoiCalc(!showRoiCalc)}
              className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'احسب العائد الخاص بك' : 'Calculate Business ROI'}</span>
            </button>
          </div>
        </div>

        {/* Mini quick facts banner card on the right (R-4/12) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-500/20 transition-colors">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-sm">
              {language === 'ar' ? 'نموذج الكفاءة المضمونة' : 'Orchestration Hub'}
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div className="space-y-1 mt-3">
            <span className="text-white font-bold text-xs block">
              {language === 'ar' ? 'حفظ %68 من ميزانية الإعلانات المفقودة' : 'Recover 68% Wasted Ad Budgets'}
            </span>
            <p className="text-[10.5px] text-slate-400 leading-normal">
              {language === 'ar'
                ? 'تقوم وكلاء الذكاء الاصطناعي بإعادة توجيه المبالغ فوراً إلى الجماهير المهتمة حقاً وتعديل العروض على مدار الساعة.'
                : 'Automated allocation rules steer traffic efficiently without manual audits. Watch conversions climb from day one.'}
            </p>
          </div>
        </div>

      </div>

      {/* Interactive Value Business ROI Calculator */}
      <AnimatePresence>
        {showRoiCalc && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6"
            id="roi-calculator-block"
          >
            <div className="flex justify-between items-start pb-4 border-b border-slate-850">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calculator className="w-4.5 h-4.5 text-indigo-400" />
                  <span>{language === 'ar' ? 'حاسبة العائد الفوري لعملك (Zenith ROI Calculator)' : 'Zenith Business ROI Value Estimator'}</span>
                </h4>
                <p className="text-xs text-slate-400">
                  {language === 'ar'
                    ? 'أدخل بيانات عملك الحالية لترى إمكانيات التوفير والمبيعات التي تحققها من خلال أتمتة Zenith.'
                    : 'Adjust parameters below to estimate saved workload and optimized outreach results.'}
                </p>
              </div>
              <button 
                onClick={() => setShowRoiCalc(false)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
              
              {/* Inputs sliders (Col-6/12) */}
              <div className="md:col-span-6 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{language === 'ar' ? 'الميزانية الإعلانية الشهرية:' : 'Monthly Ad Budget ($):'}</span>
                    <span className="text-white font-mono font-bold">${adBudget.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" 
                    min={100}
                    max={15000}
                    step={100}
                    value={adBudget}
                    onChange={(e) => setAdBudget(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{language === 'ar' ? 'ساعات التسويق وصياغة المنشورات أسبوعياً:' : 'Weekly Marketing & Design Workload:'}</span>
                    <span className="text-white font-mono font-bold">{designHours} {language === 'ar' ? 'ساعة' : 'hours'}</span>
                  </div>
                  <input 
                    type="range" 
                    min={2}
                    max={80}
                    step={1}
                    value={designHours}
                    onChange={(e) => setDesignHours(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{language === 'ar' ? 'إجمالي عدد قنوات التواصل المراد إدارتها:' : 'Number of Channels to Sync:'}</span>
                    <span className="text-white font-mono font-bold">{channelCount} {language === 'ar' ? 'قنوات' : 'social feeds'}</span>
                  </div>
                  <input 
                    type="range" 
                    min={1}
                    max={12}
                    step={1}
                    value={channelCount}
                    onChange={(e) => setChannelCount(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Calculator output cards (Col-6/12) */}
              <div className="md:col-span-6 grid grid-cols-2 gap-4">
                
                <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-1 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    {language === 'ar' ? 'ساعات العمل المحفوظة شهرياً' : 'Time Saved Monthly'}
                  </span>
                  <span className="text-xl font-black text-indigo-400 font-mono block">
                    {hoursSavedPerWeek * 4} hrs
                  </span>
                  <span className="text-[9.5px] text-slate-500 block">
                    {language === 'ar' ? 'توفير الوقت المكرر للمنشورات' : 'Freed from repetitive writing'}
                  </span>
                </div>

                <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-1 text-center font-sans">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    {language === 'ar' ? 'وفورات الميزانية المقدرة' : 'Ad Efficiency Gains'}
                  </span>
                  <span className="text-xl font-black text-emerald-400 font-mono block">
                    +${adSavings.toLocaleString()}
                  </span>
                  <span className="text-[9.5px] text-slate-500 block">
                    {language === 'ar' ? 'بفضل دقة وكيل Gemini' : 'By pruning low-performing copy'}
                  </span>
                </div>

                <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-1 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    {language === 'ar' ? 'الزيادة المتوقعة في المبيعات' : 'Projected Lead Capture'}
                  </span>
                  <span className="text-xl font-black text-purple-400 font-mono block">
                    +{leadsIncreasePercent}%
                  </span>
                  <span className="text-[9.5px] text-slate-500 block">
                    {language === 'ar' ? 'تحسين توقيت متابعة العملاء' : 'Via auto response scoring'}
                  </span>
                </div>

                <div className="bg-slate-950 p-4 border border-indigo-950/80 rounded-xl space-y-1 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-indigo-500/2 opacity-30"></div>
                  <span className="text-[10px] uppercase font-bold text-white block tracking-wider">
                    {language === 'ar' ? 'صافي القيمة المستردة شهرياً' : 'Est. Monthly Value Saved'}
                  </span>
                  <span className="text-xl font-black text-yellow-405 font-mono block">
                    ${rawDollarSavedVal.toLocaleString()}
                  </span>
                  <span className="text-[9.5px] text-slate-400 block">
                    {language === 'ar' ? 'أتمتة ذكية تسعد العملاء' : 'Total administrative value'}
                  </span>
                </div>

              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pop-Up Modal for Guided Tour Interactive Wizard */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-955/80 backdrop-blur-md" id="tour-popup-modal">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800/80 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl relative"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8 space-y-6">
                
                {/* Steps indicator headers */}
                <div className="flex items-center gap-1.5 justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">
                      {language === 'ar' ? 'جولة التمكين والمساعدة التفاعلية' : 'Interactive Guide'}
                    </span>
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-bold rounded-lg border border-indigo-500/10">
                      Step {currentStep} of {tourSteps.length}
                    </span>
                  </div>

                  {/* Dot sliders indicators */}
                  <div className="flex items-center gap-1">
                    {tourSteps.map((_, idx) => (
                      <span 
                        key={idx} 
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          idx === currentStep - 1 ? 'w-3.5 bg-indigo-500' : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Content block body */}
                <div className="space-y-4 text-center sm:text-left rtl:text-right">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mx-auto sm:mx-0 ${currentStepData.color}`}>
                    <StepIcon className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                      {language === 'ar' ? currentStepData.titleAr : currentStepData.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-350 leading-relaxed min-h-[90px]">
                      {language === 'ar' ? currentStepData.descAr : currentStepData.descEn}
                    </p>
                  </div>
                </div>

                {/* Simulated action box inside step 2/3/4/5 for interactive feel */}
                {currentStep > 1 && currentStepData.cta && (
                  <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                      <span className="text-slate-400 font-semibold">
                        {language === 'ar' ? 'تفاعل سريع مع هذا الخيار على الفور:' : 'Interact and jump directly to this tab:'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        if (currentStepData.cta?.tab) {
                          setActiveTab(currentStepData.cta.tab);
                          setIsOpen(false);
                        }
                      }}
                      className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white font-bold rounded-lg border border-indigo-500/20 text-[10px] cursor-pointer transition-colors"
                    >
                      {language === 'ar' ? currentStepData.cta.textAr : currentStepData.cta.textEn}
                    </button>
                  </div>
                )}

                {/* Bottom Controls Area Navigation buttons */}
                <div className="flex items-center justify-between border-t border-slate-850 pt-5">
                  <button
                    onClick={handlePrev}
                    disabled={currentStep === 1}
                    className="px-3.5 py-2 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-colors hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>{language === 'ar' ? 'السابق' : 'Previous'}</span>
                  </button>

                  <button
                    onClick={handleNext}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>{currentStep === tourSteps.length ? (language === 'ar' ? 'فهمت، لنبدأ!' : 'Got it, let\'s launch!') : (language === 'ar' ? 'التالي' : 'Next Step')}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
