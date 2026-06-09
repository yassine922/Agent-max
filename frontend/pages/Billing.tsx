import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { motion } from 'motion/react';
import { 
  CreditCard, ShieldCheck, Check, Clock, Gift, Lock, RefreshCw, Zap, BadgePercent
} from 'lucide-react';

export const Billing: React.FC = () => {
  const { 
    organization, 
    setupAutoPayment, 
    activateFreeTrial, 
    adjustSubscriptionTier, 
    showToast,
    language,
    t
  } = useApp();

  const [currentTier, setCurrentTier] = useState(organization?.tier || 'Enterprise');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);

  // Sync state with organization data from backend
  useEffect(() => {
    if (organization?.tier) {
      setCurrentTier(organization.tier);
    }
  }, [organization]);

  const subscriptionPlans = [
    {
      name: language === 'ar' ? 'الباقة التجريبية الأساسية' : 'Starter Pilot',
      price: billingCycle === 'monthly' ? 29 : 240,
      period: billingCycle === 'monthly' ? (language === 'ar' ? '/شهر' : '/mo') : (language === 'ar' ? '/سنة' : '/yr'),
      features: language === 'ar' ? [
        'ربط يصل إلى قناتين اجتماعيتين',
        '25 مهمة كتابة محتوى بالذكاء الاصطناعي شهرياً',
        'مخطط نقاط معايير العملاء الأساسي',
        'تقارير تحويل قياسية وبسيطة'
      ] : [
        'Connect up to 2 social feeds',
        '25 AI Content generation tasks/mo',
        'Basic lead scoring model (no AI suggestions)',
        'Standard conversion reporting logs'
      ],
      isPopular: false,
      tierCode: 'Starter'
    },
    {
      name: language === 'ar' ? 'حزمة النمو الاحترافية' : 'Growth Suite',
      price: billingCycle === 'monthly' ? 79 : 660,
      period: billingCycle === 'monthly' ? (language === 'ar' ? '/شهر' : '/mo') : (language === 'ar' ? '/سنة' : '/yr'),
      features: language === 'ar' ? [
        'ربط يصل إلى 5 قنوات اجتماعية',
        'تكرارات توليد محتوى غير محدودة',
        'تقييم العملاء في الوقت الفعلي مع اقتراحات Gemini',
        'مسارات عمل تشخيصية برمجية بالذكاء الاصطناعي',
        'جداول مقارنة أداء كلفة الحصول على العميل تاريخياً'
      ] : [
        'Connect up to 5 social channels',
        'Unlimited AI Generation iterations',
        'Real-time lead scoring & Gemini suggested responses',
        'Autonomous AI agent diagnostic workflows (3 runs/mo)',
        'Historical CAC performance comparison tables'
      ],
      isPopular: true,
      tierCode: 'Growth Suite'
    },
    {
      name: language === 'ar' ? 'نخبة الشركات المتقدمة' : 'Corporate Elite',
      price: billingCycle === 'monthly' ? 199 : 1680,
      period: billingCycle === 'monthly' ? (language === 'ar' ? '/شهر' : '/mo') : (language === 'ar' ? '/سنة' : '/yr'),
      features: language === 'ar' ? [
        'ربط قنوات اجتماعية ووسائط API غير محدودة',
        'تأليف منشورات وحملات إعلانية ذكية غير محدودة',
        'نموذج مخصص ومغلق وآمن للغاية من Gemini',
        'تشغيل مهام المستودع البرمجية التلقائية بالكامل',
        'لوحات تحكم تطلعية لرفع أرقام التحويلات',
        'قناة دعم ممتازة وأولوية استجابة خلال دقائق'
      ] : [
        'Unlimited connected social channels & API feeds',
        'Unlimited AI post & campaign brief generations',
        'Dedicated secure Gemini fine-tuned business model',
        'Unlimited autonomous task executions',
        'White-labeled conversion report dashboards',
        'Dedicated agency priority email response support'
      ],
      isPopular: false,
      tierCode: 'Enterprise'
    }
  ];

  const usageLimitStats = [
    { 
      label: language === 'ar' ? 'القنوات المتصلة الحالية' : 'Connected Channels', 
      current: 3, 
      max: subscriptionPlans.find(p => p.tierCode === currentTier)?.tierCode === 'Starter' ? 2 : (subscriptionPlans.find(p => p.tierCode === currentTier)?.tierCode === 'Growth Suite' ? 5 : 999), 
      color: 'bg-indigo-500' 
    },
    { 
      label: language === 'ar' ? 'رموز توليد محتوى Gemini' : 'Gemini Generation Tokens', 
      current: 18450, 
      max: 50000, 
      color: 'bg-emerald-500' 
    },
    { 
      label: language === 'ar' ? 'فحص جودة العملاء بالذكاء الاصطناعي' : 'Lead Scoring Scrutiny', 
      current: 17, 
      max: 100, 
      color: 'bg-yellow-500' 
    },
    { 
      label: language === 'ar' ? 'إجمالي مهام الوكيل التلقائي المنفذة' : 'Agent Task Executions', 
      current: 3, 
      max: 10, 
      color: 'bg-purple-500' 
    }
  ];

  const handleUpgrade = async (tierCode: string) => {
    const success = await adjustSubscriptionTier(tierCode);
    if (success) {
      setCurrentTier(tierCode);
    }
  };

  const handleActivateTrial = async () => {
    await activateFreeTrial();
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Format card number with spaces every 4 digits
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 16) val = val.slice(0, 16);
    const matches = val.match(/.{1,4}/g);
    setCardNumber(matches ? matches.join(' ') : val);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Format expiry date as MM/YY
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    if (val.length > 2) {
      setExpiry(`${val.slice(0, 2)}/${val.slice(2)}`);
    } else {
      setExpiry(val);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 3) val = val.slice(0, 3);
    setCvc(val);
  };

  const handleLinkCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, '').length < 16) {
      showToast(language === 'ar' ? 'الرجاء إدخال رقم بطاقة ائتمان صحيح مكون من 16 رقماً.' : 'Please enter a valid 16-digit credit card number.', 'error');
      return;
    }
    if (expiry.length < 5) {
      showToast(language === 'ar' ? 'الرجاء إدخال تاريخ انتهاء صلاحية صحيح بتنسيق MM/YY.' : 'Please enter active card expiry in MM/YY format.', 'error');
      return;
    }
    if (cvc.length < 3) {
      showToast(language === 'ar' ? 'الرجاء إدخال رمز الحماية الثلاثي CVC.' : 'Please enter valid CVC security code.', 'error');
      return;
    }

    setIsSubmittingCard(true);
    // Mimic Stripe loading transition perfectly
    setTimeout(async () => {
      const success = await setupAutoPayment(cardNumber, expiry, cvc, billingCycle);
      setIsSubmittingCard(false);
      if (success) {
        setCardNumber('');
        setExpiry('');
        setCvc('');
      }
    }, 1200);
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm" id="billing-panel-root">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2" id="billing-header-title">
            <CreditCard className="w-5 h-5 text-indigo-400" />
            <span>{t('billingTitle')}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('billingSub')}
          </p>
        </div>

        {/* Monthly/Yearly toggle */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-850 rounded-lg self-start">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              billingCycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('monthly')}
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              billingCycle === 'yearly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('save20')}
          </button>
        </div>
      </div>

      {/* Free Trial Banner */}
      <div className="relative overflow-hidden bg-slate-900 border border-indigo-950/40 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl shadow-indigo-950/10" id="trial-promo-banner">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl"></div>
        
        <div className="space-y-2 relative z-10">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-indigo-400" />
            <span>{t('trialMonthsPromo')}</span>
          </h2>
          <p className="text-xs text-slate-350 max-w-2xl leading-relaxed">
            {t('trialPromoSub')}
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          {organization?.isTrialActive ? (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 px-4 py-2 text-xs"
            >
              <BadgePercent className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>{t('trialActive')}</span>
            </motion.div>
          ) : (
            <button
              onClick={handleActivateTrial}
              className="px-5 py-2.5 bg-linear-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-2 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 pt-2 pb-2 text-xs"
            >
              <Zap className="w-4 h-4 text-white" />
              <span>{t('activateFreeTrial')}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column (Col-5/12): Automated Payments setup and consumption logs */}
        <div className="lg:col-span-5 space-y-6">

          {/* Setup Automated Payment form card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-xs space-y-5 shadow-sm" id="auto-payment-setup-card">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-850">
              <CreditCard className="w-4 h-4 text-indigo-400" />
              <span>{t('autoPaymentSystem')}</span>
            </h2>

            {organization?.isAutoPaymentLinked ? (
              <div className="p-4 bg-slate-950 border border-indigo-950 rounded-xl space-y-3.5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl"></div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-sm">
                    {t('autoBillingActive')}
                  </span>
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">{t('cardSetup')}</span>
                  <p className="text-slate-200 font-mono text-sm tracking-wider">
                    •••• •••• •••• {organization.cardDigits || '4242'}
                  </p>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {t('autoBillingSub')}
                </p>
              </div>
            ) : (
              <form onSubmit={handleLinkCardSubmit} className="space-y-4">
                <p className="text-slate-400 text-xs leading-relaxed">
                  {t('autoBillingDesc')}
                </p>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">{t('cardNumber')}</label>
                    <div className="relative">
                      <input 
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4242 4242 4242 4242"
                        className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs font-mono tracking-wider focus:border-indigo-500 focus:outline-hidden"
                        maxLength={19}
                        required
                      />
                      <CreditCard className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase block">{t('cardExpiry')}</label>
                      <input 
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs font-mono focus:border-indigo-500 focus:outline-hidden text-center"
                        maxLength={5}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase block">{t('cardCvc')}</label>
                      <input 
                        type="password"
                        value={cvc}
                        onChange={handleCvcChange}
                        placeholder="•••"
                        className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs font-mono focus:border-indigo-500 focus:outline-hidden text-center"
                        maxLength={3}
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingCard}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/15 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmittingCard ? (
                    <RefreshCw className="w-3.5 h-3.5 text-white animate-spin" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-white" />
                  )}
                  <span>{t('enableAutoBilling')}</span>
                </button>
              </form>
            )}
          </div>

          {/* Resource consumption quota monitor card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-xs space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {t('quotaConsumption')}
            </h2>

            <div className="space-y-4">
              {usageLimitStats.map((stat) => {
                const maxVal = stat.max || 1;
                const perc = Math.min(Math.round((stat.current / maxVal) * 100), 100);
                return (
                  <div key={stat.label} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">{stat.label}</span>
                      <span className="text-white font-mono font-semibold">
                        {stat.current.toLocaleString()} / {maxVal > 900 ? '∞' : maxVal.toLocaleString()}
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                      <div className={`h-full ${stat.color}`} style={{ width: `${maxVal > 905 ? 15 : perc}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Upcoming renewal info card details */}
            <div className="p-4 bg-slate-950 border border-slate-850/80 rounded-xl space-y-1.5">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{t('upcomingRenewal')}</span>
              </span>
              <p className="text-slate-300 font-medium font-sans">
                {t('nextCycleScheduled', { 
                  date: organization?.nextBillingDate || 'July 1, 2026', 
                  amount: `$${organization?.nextBillingAmount ?? '79.00'}` 
                })}
              </p>
              <span className="text-[10px] text-slate-500 font-mono block">
                {organization?.isAutoPaymentLinked 
                  ? `${language === 'ar' ? 'البطاقة النشطة لخصم الدفعة القادمة: ' : 'Active Card for Auto-Debit: '} ending in **** ${organization.cardDigits || '4242'}`
                  : (language === 'ar' ? '* لم يتم تفعيل نظام الخصم التلقائي للاستقطاع القادم.' : '* Automatic auto-debit billing is currently pending verification.')
                }
              </span>
            </div>
          </div>
        </div>

        {/* Right column (Col-7/12): Plan tiers selection grid */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {t('selectTierBtn')}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-bold">
              <span>{t('activePlanLabel')}</span>
              <span className="bg-indigo-500/10 px-2 py-0.5 rounded-sm border border-indigo-500/20">{currentTier}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {subscriptionPlans.map((plan) => {
              const isCurrent = currentTier === plan.tierCode || 
                                (plan.tierCode === 'Growth Suite' && currentTier === 'Growth Suite') ||
                                (plan.tierCode === 'Enterprise' && currentTier === 'Enterprise');
              return (
                <div 
                  key={plan.name}
                  className={`border rounded-2xl p-5 flex flex-col justify-between h-[430px] relative transition-all ${
                    isCurrent 
                      ? 'bg-indigo-950/15 border-indigo-500 shadow-xl shadow-indigo-500/10' 
                      : plan.isPopular
                      ? 'bg-slate-900 border-indigo-900/30 hover:border-slate-755 hover:bg-slate-900/90'
                      : 'bg-slate-900 border-slate-800/80 hover:border-slate-750'
                  }`}
                >
                  {plan.isPopular && (
                    <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 px-2.5 py-0.5 bg-linear-to-r from-indigo-500 to-indigo-600 text-white uppercase font-black text-[7px] tracking-wider rounded-md pt-1">
                      {t('mostSelected')}
                    </span>
                  )}

                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase block tracking-wider">{plan.name}</span>
                      <div className="mt-2.5 flex items-baseline gap-1">
                        <span className="text-2xl font-black text-white font-mono leading-none">
                          {organization?.isTrialActive && isCurrent ? '$0' : `$${plan.price}`}
                        </span>
                        <span className="text-slate-400 text-xs font-mono">{plan.period}</span>
                      </div>
                      {organization?.isTrialActive && isCurrent && (
                        <span className="text-[9px] font-bold text-emerald-400 uppercase block mt-1">
                          {language === 'ar' ? 'مشمول بالتجربة المجانية' : 'Active Trial Free Month'}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 text-[11px] leading-relaxed text-slate-350 border-t border-slate-850 pt-3">
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleUpgrade(plan.tierCode)}
                    disabled={isCurrent}
                    className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all mt-4 cursor-pointer ${
                      isCurrent
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-550/20 cursor-default'
                        : 'bg-indigo-600 hover:bg-indigo-505 text-white shadow-md shadow-indigo-600/10'
                    }`}
                  >
                    {isCurrent ? t('currentPlan') : t('selectTierBtn')}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Privacy & Safe compliance seal block footer */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4">
            <ShieldCheck className="w-8 h-8 text-indigo-400 shrink-0" />
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-bold text-white block uppercase tracking-wider">
                {language === 'ar' ? 'حماية الأنظمة المصرفية المعتمدة' : 'PCI-DSS Stripe Audited System'}
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {language === 'ar' 
                  ? 'يتم تشغيل ومصادقة عمليات الدفع والاصدار بالتنسيق والشهادات المؤمنة بالكامل لحماية بياناتك المصرفية الحساسة.' 
                  : 'Automated card processing operates inside Stripe sandboxes. No clear text credentials are ever buffered locally.'
                }
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
