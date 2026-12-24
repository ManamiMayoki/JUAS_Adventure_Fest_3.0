import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  Users,
  Compass,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Zap,
  Flame,
  Info,
  Copy,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../../services/api';
import { useAudio } from '../../context/AudioContext';
import { useQuest } from '../../context/QuestContext';
import { MissionPassTicket } from './MissionPassTicket';
import { checkIsEarlyBird } from '../../utils/earlyBird';

export const RegistrationWizard = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedNumber, setCopiedNumber] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState({ type: '', text: '' });

  const { playClick, playLevelUp, playBirdChirp } = useAudio();
  const {
    selectedAvatar,
    setSelectedAvatar,
    registrationSuccessData,
    setRegistrationSuccessData,
    setQuestStars,
  } = useQuest();

  // Official Payment Numbers
  const PAYMENT_INFO = {
    bkash: '01818668311',
    nagad: '01348062433',
    bank: {
      bankName: 'Dutch-Bangla Bank PLC (DBBL)',
      accountName: 'Jahangirnagar University Adventure Society',
      accountNumber: '115.120.0045678',
      branch: 'Savar Branch / JU Campus',
    },
  };

  // Form State
  const [formData, setFormData] = useState({
    // 1. Personal & Contact
    fullName: '',
    gender: 'Male',
    age: '',
    mobileNumber: '',
    email: '',
    emergencyContact: '',
    // 2. JU Student Status
    isJUStudent: 'Yes',
    department: '',
    batch: '',
    // 3. Race & Kit Details
    runningCategory: '10k Run', // '21.1K' or '10k Run'
    tShirtSize: 'L',
    previousExperience: '',
    partnerClub: '',
    couponCode: '',
    // 4. Payment Details
    paymentMethod: 'বিকাশ',
    transactionId: '',
    senderNumber: '',
    // 5. Mandatory Agreements
    agreedToRules: false,
    awareOfFitness: false,
    allowMediaUse: false,
  });

  // Calculate dynamic pricing
  const isEarlyBird = checkIsEarlyBird();
  const isCouponApplied =
    appliedCoupon === 'DISjuas' ||
    formData.couponCode.trim().toLowerCase() === 'disjuas';

  const handleApplyCoupon = () => {
    playClick();
    const trimmed = formData.couponCode.trim();
    if (!trimmed) {
      setAppliedCoupon('');
      setCouponFeedback({ type: '', text: '' });
      return;
    }
    if (trimmed.toLowerCase() === 'disjuas') {
      setAppliedCoupon('DISjuas');
      setFormData((prev) => ({ ...prev, couponCode: 'DISjuas' }));
      setCouponFeedback({
        type: 'success',
        text: 'Partner Club Coupon Applied — Discounted Rate Unlocked (21.1K: 1199 BDT / 10k: 1099 BDT)',
      });
    } else {
      setAppliedCoupon('');
      setCouponFeedback({
        type: 'error',
        text: 'Invalid coupon code. Enter a valid Partner Club coupon or clear it.',
      });
    }
  };

  const calculateFee = () => {
    const isJU = formData.isJUStudent === 'Yes';
    if (isCouponApplied) {
      return formData.runningCategory === '21.1K' ? 1199 : 1099;
    }

    if (formData.runningCategory === '21.1K') {
      if (isEarlyBird) {
        return 1099;
      } else {
        return isJU ? 1199 : 1299;
      }
    } else {
      if (isEarlyBird) {
        return isJU ? 899 : 999;
      }
      return isJU ? 999 : 1199;
    }
  };

  const calculatedFee = calculateFee();

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedNumber(label);
    setTimeout(() => setCopiedNumber(''), 2000);
  };

  const handleNextStep = () => {
    playClick();
    setErrorMsg('');

    if (step === 1) {
      if (!formData.fullName || !formData.age || !formData.mobileNumber || !formData.email || !formData.emergencyContact) {
        setErrorMsg('Please complete all required Personal & Contact fields.');
        return;
      }
      setStep(2);
      setQuestStars((prev) => Math.max(prev, 2));
    } else if (step === 2) {
      if (formData.isJUStudent === 'Yes' && (!formData.department || !formData.batch)) {
        setErrorMsg('Department and Batch are mandatory for Jahangirnagar University students.');
        return;
      }
      const rawCoupon = formData.couponCode.trim();
      if (rawCoupon && rawCoupon.toLowerCase() !== 'disjuas') {
        setErrorMsg('Invalid coupon code. Please enter a valid Partner Club coupon or clear it.');
        return;
      }
      setStep(3);
      setQuestStars((prev) => Math.max(prev, 3));
    } else if (step === 3) {
      if (!formData.transactionId || !formData.senderNumber) {
        setErrorMsg('Transaction ID and Sender Number are required to verify your payment.');
        return;
      }
      if (!formData.agreedToRules || !formData.awareOfFitness || !formData.allowMediaUse) {
        setErrorMsg('You must agree to all 3 mandatory checkboxes to complete enrollment.');
        return;
      }
      handleSubmitRegistration();
    }
  };

  const handlePrevStep = () => {
    playClick();
    setErrorMsg('');
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmitRegistration = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        fullName: formData.fullName,
        gender: formData.gender,
        age: Number(formData.age),
        mobileNumber: formData.mobileNumber,
        email: formData.email,
        emergencyContact: formData.emergencyContact,
        isJUStudent: formData.isJUStudent,
        department: formData.department,
        batch: formData.batch,
        runningCategory: formData.runningCategory,
        tShirtSize: formData.tShirtSize,
        previousExperience: formData.previousExperience,
        partnerClub: formData.partnerClub.trim(),
        couponCode: isCouponApplied ? 'DISjuas' : '',
        paymentMethod: formData.paymentMethod,
        transactionId: formData.transactionId,
        senderNumber: formData.senderNumber,
        agreedToRules: formData.agreedToRules,
        awareOfFitness: formData.awareOfFitness,
        allowMediaUse: formData.allowMediaUse,
        avatarClass: selectedAvatar,
        amountBDT: calculatedFee,
      };

      const res = await api.post('/registrations', payload);

      if (res.data.success) {
        playLevelUp();
        confetti({
          particleCount: 160,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#00E5FF', '#FF9E00', '#FF2A85', '#10B981'],
        });
        setRegistrationSuccessData(res.data.data);
        setQuestStars(5);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit registration. Please verify details and try again.');
    } finally {
      setLoading(false);
    }
  };

  // If successfully registered, show the Digital Mission Pass Ticket!
  if (registrationSuccessData) {
    return (
      <section id="register" className="py-20 bg-[#0B0F19] relative">
        <div className="max-w-4xl mx-auto px-4">
          <MissionPassTicket
            registration={registrationSuccessData}
            onReset={() => {
              setRegistrationSuccessData(null);
              setStep(1);
            }}
          />
        </div>
      </section>
    );
  }

  return (
    <section id="register" className="py-20 bg-[#0B0F19] relative select-none">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>DIRECT MONGODB SECURE REGISTRATION</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            REGISTER FOR <span className="text-neon-sunset">ADVENTURE FEST 3.0</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300">
            Open enrollment with direct database confirmation & automated email dispatch.
          </p>
        </div>

        {/* 3-Step Wizard Navigation */}
        <div className="hud-panel p-3 rounded-2xl mb-8 bg-[#121829] border border-[#2A3655]">
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
            {[
              { num: 1, label: 'Personal & Contact' },
              { num: 2, label: 'JU Status & Race' },
              { num: 3, label: 'Payment & Terms' },
            ].map((s) => (
              <div
                key={s.num}
                className={`py-2 px-1 rounded-xl transition-all ${
                  step === s.num
                    ? 'bg-[#00E5FF] text-[#0B0F19] font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                    : step > s.num
                    ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40'
                    : 'bg-[#182035] text-slate-500 border border-[#2A3655]'
                }`}
              >
                <div className="text-sm font-display font-extrabold">{s.num}</div>
                <div className="text-[10px] truncate">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Error Notification Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/70 border border-red-500/50 flex items-center gap-3 text-red-200 text-xs font-mono">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Wizard Card Body */}
        <div className="hud-panel p-6 sm:p-8 rounded-3xl border border-[#2A3655] bg-[#0E1526]">
          {/* STEP 1: PERSONAL & CONTACT */}
          {step === 1 && (
            <div className="space-y-5 text-left">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white">
                  Step 1: Personal & Contact Information
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your credentials will appear on your official BIB and digital Mission Pass.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Gender *
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Age *
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    required
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="e.g. 22"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Email Address (for confirmation pass) *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="yourname@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Emergency Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    placeholder="Family member / Guardian mobile number"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-xl bg-[#00E5FF] hover:bg-white text-[#0B0F19] font-display font-black text-sm flex items-center gap-2 transition-all"
                >
                  <span>NEXT: RACE & STATUS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: JU STUDENT STATUS & RACE DETAILS */}
          {step === 2 && (
            <div className="space-y-5 text-left">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white">
                  Step 2: JU Status & Race Category
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select your track (<strong>21.1K</strong> or <strong>10k Run</strong>) and kit size.
                </p>
              </div>

              {/* JU Student Conditional */}
              <div className="p-4 rounded-2xl bg-[#121829] border border-[#2A3655] space-y-4">
                <div>
                  <label className="block text-xs font-mono text-[#00E5FF] uppercase font-bold mb-2">
                    JU Student? (জাহাঙ্গীরনগর বিশ্ববিদ্যালয়ের শিক্ষার্থী?) *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Yes', 'No'].map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => {
                          playClick();
                          setFormData({ ...formData, isJUStudent: opt });
                        }}
                        className={`py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                          formData.isJUStudent === opt
                            ? 'bg-[#00E5FF] text-[#0B0F19] shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                            : 'bg-[#0B0F19] text-slate-300 border border-[#2A3655]'
                        }`}
                      >
                        {opt === 'Yes' ? 'Yes (JU Student)' : 'No (General / Non-JU)'}
                      </button>
                    ))}
                  </div>
                </div>

                {formData.isJUStudent === 'Yes' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2A3655]/60 animate-fadeIn">
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Department – বিভাগ (যদি JU শিক্ষার্থী হয়) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder="e.g. Physics / CSE / English"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Batch – ব্যাচ (যদি JU শিক্ষার্থী হয়) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.batch}
                        onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                        placeholder="e.g. 50 / 51 / 52"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Running Category Selector */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-2">
                  Running Category (ক্যাটেগরি) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { code: '21.1K', name: 'Half Marathon (21.1K)', desc: 'Full campus perimeter & botanical loop' },
                    { code: '10k Run', name: '10k Run', desc: 'Shaheed Minar loop & scenic lake trails' },
                  ].map((cat) => (
                    <div
                      key={cat.code}
                      onClick={() => {
                        playClick();
                        setFormData({ ...formData, runningCategory: cat.code });
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        formData.runningCategory === cat.code
                          ? 'bg-[#182035] border-[#FF9E00] shadow-[0_0_20px_rgba(255,158,0,0.25)] ring-1 ring-[#FF9E00]'
                          : 'bg-[#0B0F19] border-[#2A3655] hover:border-slate-500'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-display font-extrabold text-sm sm:text-base text-white">
                          {cat.name}
                        </span>
                        {formData.runningCategory === cat.code && (
                          <CheckCircle2 className="w-4 h-4 text-[#FF9E00]" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">{cat.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* T-Shirt Size & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Official Fest Dry-Fit T-Shirt Size *
                  </label>
                  <select
                    value={formData.tShirtSize}
                    onChange={(e) => setFormData({ ...formData, tShirtSize: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none font-mono"
                  >
                    <option value="XS">XS (Chest 34")</option>
                    <option value="S">S (Chest 36")</option>
                    <option value="M">M (Chest 38")</option>
                    <option value="L">L (Chest 40")</option>
                    <option value="XL">XL (Chest 42")</option>
                    <option value="XXL">XXL (Chest 44")</option>
                    <option value="3XL">3XL (Chest 46")</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Previous Running / Fest Experience (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.previousExperience}
                    onChange={(e) => setFormData({ ...formData, previousExperience: e.target.value })}
                    placeholder="e.g. Finished 10K in 2024"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>
              </div>

              {/* Partner Club Reference & Coupon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2A3655]/60">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Partner Club / Reference (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={formData.partnerClub}
                    onChange={(e) => setFormData({ ...formData, partnerClub: e.target.value })}
                    placeholder="Partner Club name / reference"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Coupon Code (Optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={40}
                      value={formData.couponCode}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setFormData({ ...formData, couponCode: nextVal });
                        if (!nextVal.trim() || nextVal.trim().toLowerCase() !== 'disjuas') {
                          setAppliedCoupon('');
                          setCouponFeedback({ type: '', text: '' });
                        }
                      }}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono focus:border-[#00E5FF] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2.5 rounded-xl bg-[#00E5FF] hover:bg-white text-[#0B0F19] font-display font-black text-xs uppercase cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>

              {(isCouponApplied || couponFeedback.text) && (
                <div
                  className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${
                    isCouponApplied || couponFeedback.type === 'success'
                      ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#10B981]'
                      : 'bg-red-950/60 border-red-500/40 text-red-200'
                  }`}
                >
                  <span>
                    {isCouponApplied
                      ? 'Partner Club Coupon Applied — Discounted Rate Unlocked (21.1K: 1199 BDT / 10k: 1099 BDT)'
                      : couponFeedback.text}
                  </span>
                </div>
              )}

              {/* Dynamic Fee Box */}
              <div className="p-4 rounded-2xl bg-[#0B0F19] border border-[#2A3655] flex items-center justify-between font-mono">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#FF9E00] block">
                    {isCouponApplied ? 'DISjuas COUPON APPLIED — PARTNER CLUB DISCOUNT' : isEarlyBird ? '⚡ EARLY BIRD RATE APPLIED' : 'REGULAR RATE'}
                  </span>
                  <span className="text-xs text-slate-300">
                    Category: <strong>{formData.runningCategory}</strong> ({formData.isJUStudent === 'Yes' ? 'JU Student' : isCouponApplied ? 'Partner Club Rate' : 'General'})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block text-[10px]">TOTAL FEE</span>
                  <span className="text-xl font-black text-[#00E5FF]">৳ {calculatedFee} BDT</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 rounded-xl bg-[#121829] text-slate-300 border border-[#2A3655] hover:text-white text-xs font-mono flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>BACK</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-2.5 rounded-xl bg-[#00E5FF] hover:bg-white text-[#0B0F19] font-display font-black text-sm flex items-center gap-2 transition-all"
                >
                  <span>NEXT: PAYMENT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT & MANDATORY TERMS */}
          {step === 3 && (
            <div className="space-y-5 text-left">
              <div>
                <h3 className="font-display font-extrabold text-xl text-white">
                  Step 3: Payment Verification & Agreements
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Send the exact fee (<strong>৳ {calculatedFee}</strong>) and provide the transaction details.
                </p>
              </div>

              {/* Payment Details Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#121829] border border-[#00E5FF]/40 space-y-3">
                <div className="flex justify-between items-center text-xs font-mono pb-2 border-b border-[#2A3655]/60">
                  <span className="text-slate-300">Exact Total Payable Amount:</span>
                  <span className="text-lg font-bold text-[#00E5FF]">৳ {calculatedFee} BDT</span>
                </div>

                <div className="text-xs font-mono font-bold text-[#FF9E00] uppercase pt-1">
                  OFFICIAL PAYMENT ACCOUNTS (SEND MONEY):
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  {/* bKash */}
                  <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-pink-400 font-bold block">বিকাশ (bKash Send Money)</span>
                      <span className="font-bold text-white text-sm">{PAYMENT_INFO.bkash}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PAYMENT_INFO.bkash, 'bkash')}
                      className="p-2 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                      title="Copy Number"
                    >
                      {copiedNumber === 'bkash' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Nagad */}
                  <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-orange-400 font-bold block">নগদ (Nagad Send Money)</span>
                      <span className="font-bold text-white text-sm">{PAYMENT_INFO.nagad}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PAYMENT_INFO.nagad, 'nagad')}
                      className="p-2 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                      title="Copy Number"
                    >
                      {copiedNumber === 'nagad' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Bank Details */}
                <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-[11px] font-mono text-slate-300">
                  <div className="text-[10px] text-[#00E5FF] font-bold uppercase mb-1">ব্যাংক অ্যাকাউন্ট (Bank Deposit / Transfer):</div>
                  <div><strong>Bank:</strong> {PAYMENT_INFO.bank.bankName}</div>
                  <div><strong>A/C Name:</strong> {PAYMENT_INFO.bank.accountName}</div>
                  <div><strong>A/C No:</strong> {PAYMENT_INFO.bank.accountNumber} | <strong>Branch:</strong> {PAYMENT_INFO.bank.branch}</div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Payment Method (পেমেন্ট মাধ্যম) *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['বিকাশ', 'নগদ', 'ব্যাংক'].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => {
                        playClick();
                        setFormData({ ...formData, paymentMethod: m });
                      }}
                      className={`py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                        formData.paymentMethod === m
                          ? 'bg-[#FF2A85] text-white shadow-[0_0_15px_rgba(255,42,133,0.4)]'
                          : 'bg-[#0B0F19] text-slate-300 border border-[#2A3655]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transaction ID & Sender Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Transaction ID – পেমেন্টের ট্রানজেকশন আইডি *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.transactionId}
                    onChange={(e) => setFormData({ ...formData, transactionId: e.target.value.toUpperCase() })}
                    placeholder="e.g. BKA879XYZ4"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono uppercase focus:border-[#00E5FF] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Sender’s Number – যে নম্বর থেকে টাকা পাঠানো হয়েছে *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.senderNumber}
                    onChange={(e) => setFormData({ ...formData, senderNumber: e.target.value })}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono focus:border-[#00E5FF] outline-none"
                  />
                </div>
              </div>

              {/* Terms & Conditions Box */}
              <div className="p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-[11px] text-slate-400 leading-relaxed space-y-2">
                <div className="font-mono font-bold text-white text-xs">Official Terms & Conditions:</div>
                <p>
                  "By registering, I agree that the registration fee is non-refundable and non-transferable. The event may be postponed or rescheduled due to unforeseen circumstances, without refund or compensation. I will not transfer my bib or change my personal information without official approval from JUAS. I agree to follow all race rules and cut-off times; failure to do so or disqualification will make me ineligible for the finisher medal. The decision of The CLUB JUAS and race officials shall be final."
                </p>
              </div>

              {/* 3 Required Checkboxes */}
              <div className="space-y-2.5 pt-1 text-xs text-slate-300 font-mono">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreedToRules}
                    onChange={(e) => setFormData({ ...formData, agreedToRules: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>Event rules and regulations মেনে চলতে সম্মত কি না। *</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.awareOfFitness}
                    onChange={(e) => setFormData({ ...formData, awareOfFitness: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>নিজের শারীরিক সক্ষমতা সম্পর্কে সচেতন কি না। *</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.allowMediaUse}
                    onChange={(e) => setFormData({ ...formData, allowMediaUse: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>ছবি ও ভিডিও প্রচারে ব্যবহারের অনুমতি। *</span>
                </label>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 rounded-xl bg-[#121829] text-slate-300 border border-[#2A3655] hover:text-white text-xs font-mono flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>BACK</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleNextStep}
                  className="px-8 py-3.5 rounded-xl font-display font-black text-sm text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_25px_rgba(0,229,255,0.4)] flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <span>CONFIRMING & ISSUING PASS...</span>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-[#0B0F19]" />
                      <span>SUBMIT & GET MISSION PASS</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
