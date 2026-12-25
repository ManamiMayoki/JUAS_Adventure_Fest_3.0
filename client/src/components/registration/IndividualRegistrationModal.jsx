import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  X,
  AlertCircle,
  Copy,
  Check,
  Zap,
  ShieldCheck,
  Flame,
  Footprints,
  Info,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../../services/api';
import { useAudio } from '../../context/AudioContext';
import { useQuest } from '../../context/QuestContext';
import { MissionPassTicket } from './MissionPassTicket';
import { checkIsEarlyBird } from '../../utils/earlyBird';

const OfficialTermsBox = React.memo(() => (
  <div className="p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-[11px] text-slate-300 leading-relaxed space-y-2.5">
    <div className="flex items-center justify-between border-b border-[#2A3655] pb-2">
      <div className="font-mono font-bold text-white text-xs flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-[#00E5FF]" />
        <span>Official Rules & Regulations:</span>
      </div>
      <span className="text-[10px] font-mono text-[#FF9E00]">MANDATORY PROTOCOLS</span>
    </div>

    <div className="max-h-52 overflow-y-auto space-y-2 pr-1 font-sans text-[11px]">
      <div className="flex items-start gap-1.5">
        <span className="text-[#FF9E00] shrink-0 font-bold font-mono">👉 Liability:</span>
        <span className="text-slate-300">The organizers are not liable for any injuries, accidents, or loss of personal belongings during the events.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#00E5FF] shrink-0 font-bold font-mono">👉 Decisions:</span>
        <span className="text-slate-300">The decisions of judges and event organizers are final and binding in all matters.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#FF2A85] shrink-0 font-bold font-mono">👉 Media Consent:</span>
        <span className="text-slate-300">By participating, you consent to being photographed or filmed during the events for promotional purposes.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#10B981] shrink-0 font-bold font-mono">👉 Refunds:</span>
        <span className="text-slate-300">Registration fees are non-refundable, except in the case of event cancellation.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#FF9E00] shrink-0 font-bold font-mono">👉 Health Declaration:</span>
        <span className="text-slate-300">Participants must declare that they are physically fit to run. A medical certificate may be required.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#00E5FF] shrink-0 font-bold font-mono">👉 Time Limits:</span>
        <span className="text-slate-300">Participants must complete the race within 3 Hours 30 Minutes for 21.1K Half Marathon and 90 Minutes for 10K Mini Marathon to be eligible for awards.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#FF2A85] shrink-0 font-bold font-mono">👉 Route Compliance:</span>
        <span className="text-slate-300">Participants must follow the designated route and checkpoints. Deviating from the route will lead to disqualification.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-amber-400 shrink-0 font-bold font-mono">👉 Prohibited Items:</span>
        <span className="text-slate-300">Use of bicycles, roller skates, or any other mobility aids is not allowed unless pre-approved by organizers.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-red-400 shrink-0 font-bold font-mono">👉 Prohibited Substances:</span>
        <span className="text-slate-300">Use of drugs or smoking during the event is strictly prohibited.</span>
      </div>

      <div className="flex items-start gap-1.5">
        <span className="text-[#00E5FF] shrink-0 font-bold font-mono">👉 Reporting Time:</span>
        <span className="text-slate-300">Runners must report at least 30 minutes before the event time.</span>
      </div>
    </div>
  </div>
));

const SubmitControl = React.memo(({ loading, payableFee }) => {
  const [loadingTime, setLoadingTime] = useState(0);

  useEffect(() => {
    if (!loading) {
      setLoadingTime(0);
      return undefined;
    }

    setLoadingTime(0);
    const interval = setInterval(() => {
      setLoadingTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [loading]);

  return (
    <>
      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 rounded-xl font-display font-black text-sm sm:text-base text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_30px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
      >
        {loading ? (
          <span>CONFIRMING & ISSUING PASS... ({loadingTime}s)</span>
        ) : (
          <>
            <Zap className="w-5 h-5 text-[#0B0F19]" />
            <span>SUBMIT INDIVIDUAL REGISTRATION (৳{payableFee})</span>
          </>
        )}
      </button>

      {loading && loadingTime >= 4 && (
        <div className="p-3.5 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/40 text-[#00E5FF] text-xs font-mono animate-pulse flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#00E5FF]" />
          <div>
            <div className="font-bold text-white">Connecting to secure cloud backend ({loadingTime}s)...</div>
            <div className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
              Free cloud instances take 30–50 seconds on cold start. Your registration and Google Sheets backup are actively processing—please do not close or refresh this tab!
            </div>
          </div>
        </div>
      )}
    </>
  );
});

const PAYMENT_INFO = {
  bkash: '01705714078',
  nagad: '01348062433',
  bankName: 'Agrani Bank PLC',
  bankAccountName: 'JU Adventure Society',
  bankAccountNo: '0200023212068',
  bankPhone: '01813142266',
};

export const IndividualRegistrationModal = ({ isOpen, onClose, initialSegment = '10k Run' }) => {
  const { playClick, playLevelUp } = useAudio();
  const { setQuestStars, setRegistrationSuccessData } = useQuest();

  const [selectedSegment, setSelectedSegment] = useState(initialSegment);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedNumber, setCopiedNumber] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState({ type: '', text: '' });
  const lastHealthPingRef = useRef(0);

  const isEarlyBird = useMemo(() => checkIsEarlyBird(), [isOpen]);

  const [formData, setFormData] = useState({
    fullName: '',
    gender: 'Male',
    age: '',
    mobileNumber: '',
    email: '',
    emergencyContact: '',
    isJUStudent: 'Yes',
    department: '',
    batch: '',
    runningCategory: '10.5k',
    tShirtSize: 'L',
    previousExperience: '',
    partnerClub: '',
    couponCode: '',
    paymentMethod: 'bKash',
    transactionId: '',
    senderNumber: '',
    agreedToRules: false,
    awareOfFitness: false,
    allowMediaUse: false,
  });

  // Sync segment and pre-warm cloud backend when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (initialSegment) {
      setSelectedSegment(initialSegment);
      if (initialSegment === 'Half Marathon (21.1K)') {
        setFormData((prev) => ({ ...prev, runningCategory: '21.1K' }));
      } else {
        setFormData((prev) => ({ ...prev, runningCategory: '10.5k' }));
      }
    }
    setErrorMsg('');
    setSuccessData(null);
    setAppliedCoupon('');
    setCouponFeedback({ type: '', text: '' });
    setFormData((prev) => ({ ...prev, partnerClub: '', couponCode: '' }));

    const now = Date.now();
    if (now - lastHealthPingRef.current > 45000) {
      lastHealthPingRef.current = now;
      api.get('/health').catch(() => {});
    }
  }, [initialSegment, isOpen]);

  const updateField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const isCouponApplied = useMemo(() => {
    return (
      appliedCoupon === 'DISjuas' ||
      formData.couponCode.trim().toLowerCase() === 'disjuas'
    );
  }, [appliedCoupon, formData.couponCode]);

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
      updateField('couponCode', 'DISjuas');
      setCouponFeedback({
        type: 'success',
        text: 'Partner Club Coupon Applied — Discounted Rate Unlocked (21.1K: 1199 BDT / 10k: 1099 BDT)',
      });
    } else {
      setAppliedCoupon('');
      setCouponFeedback({
        type: 'error',
        text: 'Invalid coupon code. Enter a valid Partner Club coupon or clear this field.',
      });
    }
  };

  const handleClearCoupon = () => {
    playClick();
    setAppliedCoupon('');
    updateField('couponCode', '');
    setCouponFeedback({ type: '', text: '' });
  };

  const payableFee = useMemo(() => {
    const isJU = formData.isJUStudent === 'Yes';
    const isHalfMarathon =
      selectedSegment === 'Half Marathon (21.1K)' || formData.runningCategory === '21.1K';

    if (isCouponApplied) {
      return isHalfMarathon ? 1199 : 1099;
    }

    if (isHalfMarathon) {
      if (isEarlyBird) {
        return 1099;
      }
      return isJU ? 1199 : 1299;
    }

    if (isEarlyBird) {
      return isJU ? 899 : 999;
    }
    return isJU ? 999 : 1199;
  }, [selectedSegment, formData.runningCategory, formData.isJUStudent, isCouponApplied, isEarlyBird]);

  if (!isOpen) return null;

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedNumber(label);
    setTimeout(() => setCopiedNumber(''), 2000);
  };

  const handleSegmentChange = (seg) => {
    playClick();
    setSelectedSegment(seg);
    if (seg === 'Half Marathon (21.1K)') {
      updateField('runningCategory', '21.1K');
    } else if (seg === '10k Run') {
      updateField('runningCategory', '10.5k');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.fullName.trim() || !formData.age || !formData.mobileNumber.trim() || !formData.email.trim() || !formData.emergencyContact.trim()) {
      setErrorMsg('Please fill in all required personal and contact fields.');
      return;
    }

    if (formData.isJUStudent === 'Yes' && (!formData.department.trim() || !formData.batch.trim())) {
      setErrorMsg('Department and Batch are mandatory for JU students.');
      return;
    }

    if (!formData.transactionId.trim() || !formData.senderNumber.trim()) {
      setErrorMsg('Please enter your payment Transaction ID and Sender Number.');
      return;
    }

    if (!formData.agreedToRules || !formData.awareOfFitness || !formData.allowMediaUse) {
      setErrorMsg('You must agree to all 3 mandatory agreement checkboxes.');
      return;
    }

    const rawCoupon = formData.couponCode.trim();
    if (rawCoupon && rawCoupon.toLowerCase() !== 'disjuas') {
      setErrorMsg('Invalid coupon code. Please enter a valid Partner Club coupon or clear the coupon field.');
      return;
    }

    setLoading(true);

    try {
      const normalizedCoupon = isCouponApplied ? 'DISjuas' : '';
      const payload = {
        selectedSegment,
        fullName: formData.fullName.trim(),
        gender: formData.gender,
        age: Number(formData.age),
        mobileNumber: formData.mobileNumber.trim(),
        email: formData.email.trim(),
        emergencyContact: formData.emergencyContact.trim(),
        isJUStudent: formData.isJUStudent,
        department: formData.department.trim(),
        batch: formData.batch.trim(),
        runningCategory: selectedSegment === 'Half Marathon (21.1K)' || formData.runningCategory === '21.1K' ? '21.1K' : '10k Run',
        tShirtSize: formData.tShirtSize,
        previousExperience: formData.previousExperience.trim(),
        partnerClub: formData.partnerClub.trim(),
        couponCode: normalizedCoupon,
        paymentMethod: formData.paymentMethod,
        transactionId: formData.transactionId.trim().toUpperCase(),
        senderNumber: formData.senderNumber.trim(),
        agreedToRules: formData.agreedToRules,
        awareOfFitness: formData.awareOfFitness,
        allowMediaUse: formData.allowMediaUse,
        amountBDT: payableFee,
      };

      const res = await api.post('/registrations', payload);

      if (res.data.success) {
        playLevelUp();
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.6 },
          disableForReducedMotion: true,
          colors: ['#00E5FF', '#FF9E00', '#FF2A85', '#10B981'],
        });
        setSuccessData(res.data.data);
        setRegistrationSuccessData(res.data.data);
        setQuestStars(5);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit registration. Please verify details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#050811]/92 overflow-y-auto animate-fadeIn select-none print:p-0 print:m-0 print:static print:bg-transparent print:overflow-visible">
      <div className="relative w-full max-w-3xl my-6 bg-[#0B0F19] border border-[#00E5FF]/40 rounded-3xl shadow-[0_0_60px_rgba(0,229,255,0.25)] overflow-hidden print:border-none print:shadow-none print:bg-transparent print:m-0 print:p-0 print:max-w-none">
        {/* Top Accent Bar */}
        <div className="no-print h-2 bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85]" />

        {/* Modal Header */}
        <div className="no-print p-5 sm:p-6 bg-[#121829] border-b border-[#2A3655] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/juas-logo.png"
              alt="JUAS Emblem"
              className="w-10 h-10 object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.4)]"
            />
            <div>
              <div className="text-[10px] font-mono font-bold tracking-widest text-[#00E5FF] uppercase">
                INDIVIDUAL REGISTRATION // JUAS ADVENTURE FEST 3.0
              </div>
              <h3 className="font-display font-black text-lg sm:text-2xl text-white">
                {selectedSegment}
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-[#182035] text-slate-400 hover:text-white border border-[#2A3655] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-8 max-h-[78vh] overflow-y-auto overscroll-contain print:max-h-none print:overflow-visible print:p-0 print:m-0">
          {successData ? (
            <div className="space-y-6">
              <MissionPassTicket
                registration={successData}
                onReset={() => {
                  setSuccessData(null);
                  onClose();
                }}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 text-left">
              {/* Segment Selector Tabs */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-2">
                  1. Selected Segment / Event:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'Half Marathon (21.1K)', label: 'Half Marathon (21.1K)', icon: Footprints },
                    { id: '10k Run', label: '10k Run', icon: Flame },
                  ].map((seg) => {
                    const Icon = seg.icon;
                    const isActive = selectedSegment === seg.id;
                    return (
                      <button
                        type="button"
                        key={seg.id}
                        onClick={() => handleSegmentChange(seg.id)}
                        className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-center gap-2 transition-all ${
                          isActive
                            ? 'bg-[#00E5FF] text-[#0B0F19] font-bold border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                            : 'bg-[#121829] text-slate-300 border-[#2A3655] hover:border-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{seg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal & Contact Grid */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#121829] border border-[#2A3655] space-y-4">
                <div className="text-xs font-mono font-bold text-[#FF9E00] uppercase">
                  2. Personal & Contact Details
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
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Gender *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Male', 'Female'].map((g) => (
                        <button
                          type="button"
                          key={g}
                          onClick={() => {
                            playClick();
                            updateField('gender', g);
                          }}
                          className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                            formData.gender === g
                              ? 'bg-[#FF9E00] text-[#0B0F19] border-[#FF9E00]'
                              : 'bg-[#0B0F19] text-slate-300 border-[#2A3655]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      required
                      min="10"
                      max="100"
                      value={formData.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      placeholder="e.g. 22"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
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
                      onChange={(e) => updateField('mobileNumber', e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none font-mono"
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
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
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
                      onChange={(e) => updateField('emergencyContact', e.target.value)}
                      placeholder="Guardian / Family member phone number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* JU Student Status & Race Kit Grid */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#121829] border border-[#2A3655] space-y-4">
                <div className="text-xs font-mono font-bold text-[#00E5FF] uppercase">
                  3. Student Status & Track Details
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-2">
                    JU Student? *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Yes', 'No'].map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => {
                          playClick();
                          updateField('isJUStudent', opt);
                        }}
                        className={`py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                          formData.isJUStudent === opt
                            ? 'bg-[#00E5FF] text-[#0B0F19] border-[#00E5FF]'
                            : 'bg-[#0B0F19] text-slate-300 border-[#2A3655]'
                        }`}
                      >
                        {opt === 'Yes' ? 'Yes (JU Student)' : 'No (General / Non-JU)'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditional Dept & Batch */}
                {formData.isJUStudent === 'Yes' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2A3655]/60 animate-fadeIn">
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Department (if JU student) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.department}
                        onChange={(e) => updateField('department', e.target.value)}
                        placeholder="e.g. CSE / Physics / Botany"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Batch (if JU student) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.batch}
                        onChange={(e) => updateField('batch', e.target.value)}
                        placeholder="e.g. 50 / 51 / 52"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Running Category */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Running Category *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { code: '10.5k', label: '10k Run' },
                      { code: '21.1K', label: 'Half Marathon (21.1K)' },
                    ].map((cat) => (
                      <button
                        type="button"
                        key={cat.code}
                        onClick={() => {
                          playClick();
                          updateField('runningCategory', cat.code);
                          if (cat.code === '21.1K') {
                            setSelectedSegment('Half Marathon (21.1K)');
                          } else {
                            setSelectedSegment('10k Run');
                          }
                        }}
                        className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                          formData.runningCategory === cat.code || (cat.code === '21.1K' && selectedSegment === 'Half Marathon (21.1K)') || (cat.code === '10.5k' && selectedSegment === '10k Run')
                            ? 'bg-[#FF9E00] text-[#0B0F19] border-[#FF9E00]'
                            : 'bg-[#0B0F19] text-slate-300 border-[#2A3655]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* T-Shirt Size & Previous Experience */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      T-Shirt Size (Dry-Fit) *
                    </label>
                    <select
                      value={formData.tShirtSize}
                      onChange={(e) => updateField('tShirtSize', e.target.value)}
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
                      Previous Experience (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.previousExperience}
                      onChange={(e) => updateField('previousExperience', e.target.value)}
                      placeholder="e.g. Marathon finisher / Trekker"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                </div>

                {/* Partner Club / Reference & Coupon Code */}
                <div className="pt-3 border-t border-[#2A3655]/60 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Partner Club / Reference (Optional)
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={formData.partnerClub}
                        onChange={(e) => updateField('partnerClub', e.target.value)}
                        placeholder="e.g. Partner Club name or reference"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Coupon Code (Optional)
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            maxLength={40}
                            value={formData.couponCode}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              updateField('couponCode', nextVal);
                              if (!nextVal.trim()) {
                                setAppliedCoupon('');
                                setCouponFeedback({ type: '', text: '' });
                              } else if (appliedCoupon && nextVal.trim().toLowerCase() !== 'disjuas') {
                                setAppliedCoupon('');
                                setCouponFeedback({ type: '', text: '' });
                              }
                            }}
                            placeholder="Enter coupon code"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono focus:border-[#00E5FF] outline-none"
                          />
                          <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-4 py-2.5 rounded-xl bg-[#00E5FF] hover:bg-white text-[#0B0F19] font-display font-black text-xs uppercase tracking-wide shrink-0 transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                        {isCouponApplied && (
                          <button
                            type="button"
                            onClick={handleClearCoupon}
                            className="px-2.5 py-2.5 rounded-xl bg-[#182035] border border-[#2A3655] text-slate-300 hover:text-white text-xs font-mono shrink-0 cursor-pointer"
                            title="Remove coupon"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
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
                      {isCouponApplied || couponFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <span>
                        {isCouponApplied
                          ? 'Partner Club Coupon Applied — Discounted Rate Unlocked (21.1K: 1199 BDT / 10k: 1099 BDT)'
                          : couponFeedback.text}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Instructions & Fields */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#121829] border border-[#00E5FF]/40 space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-[#2A3655]/60 text-xs font-mono">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-slate-300">Calculated Payable Fee:</span>
                    {isCouponApplied && (
                      <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-[10px] font-bold uppercase">
                        Coupon DISjuas Active (Partner Club Discount)
                      </span>
                    )}
                  </div>
                  <span className="text-xl font-bold text-[#00E5FF]">৳ {payableFee} BDT</span>
                </div>

                <div className="text-xs font-mono font-bold text-[#FF9E00] uppercase">
                  OFFICIAL PAYMENT ACCOUNTS (SEND MONEY):
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-pink-400 font-bold block">bKash (Send Money)</span>
                      <span className="font-bold text-white text-sm">{PAYMENT_INFO.bkash}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PAYMENT_INFO.bkash, 'bkash')}
                      className="p-2 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                    >
                      {copiedNumber === 'bkash' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-orange-400 font-bold block">Nagad (Send Money)</span>
                      <span className="font-bold text-white text-sm">{PAYMENT_INFO.nagad}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(PAYMENT_INFO.nagad, 'nagad')}
                      className="p-2 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                    >
                      {copiedNumber === 'nagad' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Bank Account & Payment Phone / Bangla QR */}
                <div className="p-3 rounded-xl bg-[#0B0F19] border border-[#2A3655] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[10px] text-[#00E5FF] font-bold block uppercase">
                      Bank Payment ({PAYMENT_INFO.bankName})
                    </span>
                    <div className="text-[11px] text-slate-300">
                      A/C Name: <strong className="text-white">{PAYMENT_INFO.bankAccountName}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-[#121829] px-2.5 py-1.5 rounded-lg border border-[#2A3655]/70">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Account No</span>
                        <span className="font-bold text-white text-xs sm:text-sm">{PAYMENT_INFO.bankAccountNo}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(PAYMENT_INFO.bankAccountNo, 'bankAc')}
                        className="p-1.5 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                        title="Copy Account No"
                      >
                        {copiedNumber === 'bankAc' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-[#121829] px-2.5 py-1.5 rounded-lg border border-[#2A3655]/70">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Phone Number</span>
                        <span className="font-bold text-white text-xs sm:text-sm">{PAYMENT_INFO.bankPhone}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(PAYMENT_INFO.bankPhone, 'bankPhone')}
                        className="p-1.5 rounded-lg bg-[#182035] hover:bg-[#202945] text-slate-300"
                        title="Copy Phone Number"
                      >
                        {copiedNumber === 'bankPhone' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-center">
                    <a
                      href="/qr.jpeg"
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open Bangla QR Payment"
                      className="block rounded-xl overflow-hidden border border-[#2A3655] hover:border-[#00E5FF] transition-colors bg-white p-1"
                    >
                      <img
                        src="/qr.jpeg"
                        alt="Agrani Smartpay Bangla QR - JU Adventure Society"
                        className="w-24 h-32 object-cover rounded-lg"
                      />
                    </a>
                    <span className="text-[9px] text-slate-400 mt-1">Click to enlarge QR</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Payment Method *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['bKash', 'Nagad', 'Bank'].map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => {
                          playClick();
                          updateField('paymentMethod', m);
                        }}
                        className={`py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                          formData.paymentMethod === m
                            ? 'bg-[#FF2A85] text-white border-[#FF2A85] shadow-[0_0_15px_rgba(255,42,133,0.4)]'
                            : 'bg-[#0B0F19] text-slate-300 border-[#2A3655]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Transaction ID (TrxID) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.transactionId}
                      onChange={(e) => updateField('transactionId', e.target.value.toUpperCase())}
                      placeholder="e.g. BKA987XYZ"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono uppercase focus:border-[#00E5FF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Sender's Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.senderNumber}
                      onChange={(e) => updateField('senderNumber', e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm font-mono focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Memoized Agreement & Mandatory Terms Box */}
              <OfficialTermsBox />

              {/* 3 Agreement Checkboxes */}
              <div className="space-y-2.5 pt-1 text-xs text-slate-300 font-mono">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreedToRules}
                    onChange={(e) => updateField('agreedToRules', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>I agree to follow all official event rules, terms, and safety regulations. *</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.awareOfFitness}
                    onChange={(e) => updateField('awareOfFitness', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>I confirm that I am aware of my physical fitness and health capabilities. *</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.allowMediaUse}
                    onChange={(e) => updateField('allowMediaUse', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#00E5FF] bg-[#0B0F19] border-[#2A3655] focus:ring-0 cursor-pointer"
                  />
                  <span>I grant permission for photo and video documentation for official promotional use. *</span>
                </label>
              </div>

              {/* Error Alert */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 flex items-center gap-2 text-red-200 text-xs font-mono">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Isolated Submit CTA & Cold-Start Status */}
              <SubmitControl loading={loading} payableFee={payableFee} />
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
