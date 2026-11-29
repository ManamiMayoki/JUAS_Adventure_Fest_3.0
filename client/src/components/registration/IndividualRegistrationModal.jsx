import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Zap,
  ShieldCheck,
  Flame,
  Footprints,
  Compass,
  ArrowRight,
  Info,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../../services/api';
import { useAudio } from '../../context/AudioContext';
import { useQuest } from '../../context/QuestContext';
import { MissionPassTicket } from './MissionPassTicket';

export const IndividualRegistrationModal = ({ isOpen, onClose, initialSegment = '10k Run' }) => {
  const { playClick, playLevelUp } = useAudio();
  const { setQuestStars, setRegistrationSuccessData } = useQuest();

  // Selected Segment State
  const [selectedSegment, setSelectedSegment] = useState(initialSegment);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedNumber, setCopiedNumber] = useState('');
  const [successData, setSuccessData] = useState(null);

  // Early Bird Check
  const targetDateStr = import.meta.env.VITE_EARLY_BIRD_END_DATE || '2027-01-15T23:59:59+06:00';
  const isEarlyBird = new Date() <= new Date(targetDateStr);

  // Form State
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
    runningCategory: '10.5k', // '10.5k' or '21.1K'
    tShirtSize: 'L',
    previousExperience: '',
    paymentMethod: 'বিকাশ',
    transactionId: '',
    senderNumber: '',
    agreedToRules: false,
    awareOfFitness: false,
    allowMediaUse: false,
  });

  // Keep segment in sync when modal opens
  useEffect(() => {
    if (initialSegment) {
      setSelectedSegment(initialSegment);
      if (initialSegment === 'Half Marathon (21.1K)') {
        setFormData((prev) => ({ ...prev, runningCategory: '21.1K' }));
      } else if (initialSegment === '10k Run') {
        setFormData((prev) => ({ ...prev, runningCategory: '10.5k' }));
      } else {
        setFormData((prev) => ({ ...prev, runningCategory: '10.5k' }));
      }
    }
    setErrorMsg('');
    setSuccessData(null);
  }, [initialSegment, isOpen]);

  if (!isOpen) return null;

  // Official Payment Numbers
  const PAYMENT_INFO = {
    bkash: '01859277868',
    nagad: '01348062433',
    bank: 'Dutch-Bangla Bank PLC (DBBL), A/C Name: JU Adventure Society, A/C: 115.120.0045678, Savar Branch',
  };

  // Dynamic fee calculation
  const calculatePayableFee = () => {
    if (selectedSegment === 'Treasure Hunt') {
      return isEarlyBird
        ? formData.isJUStudent === 'Yes' ? 350 : 450
        : formData.isJUStudent === 'Yes' ? 450 : 550;
    }

    if (selectedSegment === 'Half Marathon (21.1K)' || formData.runningCategory === '21.1K') {
      if (isEarlyBird) {
        return formData.isJUStudent === 'Yes' ? 1050 : 1099;
      }
      return formData.isJUStudent === 'Yes' ? 1099 : 1299;
    }

    // 10k Run / 10.5k
    if (isEarlyBird) {
      return formData.isJUStudent === 'Yes' ? 899 : 999;
    }
    return formData.isJUStudent === 'Yes' ? 999 : 1199;
  };

  const payableFee = calculatePayableFee();

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedNumber(label);
    setTimeout(() => setCopiedNumber(''), 2000);
  };

  const handleSegmentChange = (seg) => {
    playClick();
    setSelectedSegment(seg);
    if (seg === 'Half Marathon (21.1K)') {
      setFormData((prev) => ({ ...prev, runningCategory: '21.1K' }));
    } else if (seg === '10k Run') {
      setFormData((prev) => ({ ...prev, runningCategory: '10.5k' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Validations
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

    setLoading(true);

    try {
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
        runningCategory: selectedSegment === 'Treasure Hunt' ? 'N/A' : (formData.runningCategory === '21.1K' ? '21.1K' : '10k Run'),
        tShirtSize: formData.tShirtSize,
        previousExperience: formData.previousExperience.trim(),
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
          particleCount: 150,
          spread: 85,
          origin: { y: 0.6 },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn select-none">
      <div className="relative w-full max-w-3xl my-6 bg-[#0B0F19] border border-[#00E5FF]/40 rounded-3xl shadow-[0_0_60px_rgba(0,229,255,0.25)] overflow-hidden">
        {/* Top Accent Bar */}
        <div className="h-2 bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85]" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-[#121829] border-b border-[#2A3655] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logos/fest-logo.jpeg"
              alt="JUAS Fest 3.0"
              className="w-10 h-10 rounded-xl object-cover border border-[#00E5FF]/40 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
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
        <div className="p-5 sm:p-8 max-h-[78vh] overflow-y-auto">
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
                  1. Selected Segment / Event (ইভেন্ট পরিবর্তন করতে পারেন):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'Treasure Hunt', label: 'Treasure Hunt', icon: Compass },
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
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Gender (লিঙ্গ) *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Male', 'Female'].map((g) => (
                        <button
                          type="button"
                          key={g}
                          onClick={() => {
                            playClick();
                            setFormData({ ...formData, gender: g });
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
                      Age (বয়স) *
                    </label>
                    <input
                      type="number"
                      required
                      min="10"
                      max="100"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="e.g. 22"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Mobile Number (মোবাইল নম্বর) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.mobileNumber}
                      onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Email Address (ইমেইল - কনফার্মেশনের জন্য) *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Emergency Contact (জরুরি যোগাযোগের নম্বর) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.emergencyContact}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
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
                        Department – বিভাগ (যদি JU শিক্ষার্থী হয়) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder="e.g. CSE / Physics / Botany"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-slate-300 mb-1">
                        Batch – (যদি JU শিক্ষার্থী হয়) *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.batch}
                        onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                        placeholder="e.g. 50 / 51 / 52"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Running Category (for half marathon / 10k run) */}
                {selectedSegment !== 'Treasure Hunt' && (
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Running Category (ক্যাটেগরি) *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { code: '10.5k', label: '10.5k Run' },
                        { code: '21.1K', label: '21.1K Half Marathon' },
                      ].map((cat) => (
                        <button
                          type="button"
                          key={cat.code}
                          onClick={() => {
                            playClick();
                            setFormData({ ...formData, runningCategory: cat.code });
                            if (cat.code === '21.1K') {
                              setSelectedSegment('Half Marathon (21.1K)');
                            } else {
                              setSelectedSegment('10k Run');
                            }
                          }}
                          className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                            formData.runningCategory === cat.code
                              ? 'bg-[#FF9E00] text-[#0B0F19] border-[#FF9E00]'
                              : 'bg-[#0B0F19] text-slate-300 border-[#2A3655]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* T-Shirt Size & Previous Experience */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      T-Shirt Size (ড্রাই-ফিট টি-শার্ট সাইজ) *
                    </label>
                    <select
                      value={formData.tShirtSize}
                      onChange={(e) => setFormData({ ...formData, tShirtSize: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none font-mono"
                    >
                      <option value="S">S (Chest 36")</option>
                      <option value="M">M (Chest 38")</option>
                      <option value="L">L (Chest 40")</option>
                      <option value="XL">XL (Chest 42")</option>
                      <option value="XXL">XXL (Chest 44")</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">
                      Previous Experience (পূর্ববর্তী অভিজ্ঞতা)
                    </label>
                    <input
                      type="text"
                      value={formData.previousExperience}
                      onChange={(e) => setFormData({ ...formData, previousExperience: e.target.value })}
                      placeholder="e.g. Marathon finisher / Trekker"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-white text-sm focus:border-[#00E5FF] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Instructions & Fields */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#121829] border border-[#00E5FF]/40 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-[#2A3655]/60 text-xs font-mono">
                  <span className="text-slate-300">Calculated Payable Fee:</span>
                  <span className="text-xl font-bold text-[#00E5FF]">৳ {payableFee} BDT</span>
                </div>

                <div className="text-xs font-mono font-bold text-[#FF9E00] uppercase">
                  OFFICIAL PAYMENT ACCOUNTS (SEND MONEY):
                </div>

                {/* Payment Numbers */}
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
                    >
                      {copiedNumber === 'nagad' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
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

                {/* TrxID & Sender Number */}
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
                      placeholder="e.g. BKA987XYZ"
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
              </div>

              {/* Agreement & Mandatory Terms Box */}
              <div className="p-4 rounded-xl bg-[#0B0F19] border border-[#2A3655] text-[11px] text-slate-400 leading-relaxed space-y-2">
                <div className="font-mono font-bold text-white text-xs">Official Terms & Conditions:</div>
                <p>
                  "By registering, I agree that the registration fee is non-refundable and non-transferable. The event may be postponed or rescheduled due to unforeseen circumstances, without refund or compensation. I will not transfer my bib or change my personal information without official approval from JUAS. I agree to follow all race rules and cut-off times; failure to do so or disqualification will make me ineligible for the finisher medal. The decision of The CLUB JUAS and race officials shall be final."
                </p>
              </div>

              {/* 3 Agreement Checkboxes */}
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

              {/* Error Alert */}
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 flex items-center gap-2 text-red-200 text-xs font-mono">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-display font-black text-sm sm:text-base text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_30px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span>CONFIRMING & ISSUING PASS...</span>
                ) : (
                  <>
                    <Zap className="w-5 h-5 text-[#0B0F19]" />
                    <span>SUBMIT INDIVIDUAL REGISTRATION (৳{payableFee})</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
