
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard, 
  Wallet, 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Users, 
  Phone, 
  User, 
  Mail,
  StickyNote,
  CheckCircle,
  AlertCircle,
  Hash,
  Globe,
  Info,
  CreditCard as CardIcon,
  CalendarDays,
  Lock
} from 'lucide-react';
import { saveBooking, removeHold } from '../store';
import { BookingStatus, PaymentMethod, Slot, Booking } from '../types';

const COUNTRIES = [
  { code: 'BD', name: 'Bangladesh', prefix: '+880', regex: /^(?:\+8801|01)[3-9]\d{8}$/ },
  { code: 'US', name: 'USA', prefix: '+1', regex: /^\+?1?\d{10}$/ },
  { code: 'GB', name: 'UK', prefix: '+44', regex: /^\+?44?\d{10}$/ },
  { code: 'IN', name: 'India', prefix: '+91', regex: /^\+?91?\d{10}$/ },
  { code: 'AE', name: 'UAE', prefix: '+971', regex: /^\+?971?\d{9}$/ }
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState<{ date: string, slots: Slot[], totalPrice: number } | null>(null);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    teamName: '',
    note: '',
    paymentMethod: PaymentMethod.CASH,
    transactionId: '',
    senderPhone: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolderName: ''
  });
  
  const [errors, setErrors] = useState<{ 
    phone?: string, 
    transactionId?: string, 
    senderPhone?: string,
    cardNumber?: string,
    expiryDate?: string,
    cvv?: string,
    cardHolderName?: string
  }>({});

  useEffect(() => {
    const data = sessionStorage.getItem('pending_booking');
    if (!data) {
      navigate('/booking');
      return;
    }
    setBookingData(JSON.parse(data));
  }, [navigate]);

  if (!bookingData) return null;

  const validate = () => {
    const newErrors: typeof errors = {};
    
    // Generic phone regex for additional phone fields
    const genericPhoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,12}$/;

    // Phone validation based on selected country
    const fullPhone = formData.phone.startsWith('+') ? formData.phone : selectedCountry.prefix + formData.phone.replace(/^0+/, '');
    if (!selectedCountry.regex.test(fullPhone.replace(/\s/g, ''))) {
      newErrors.phone = `Invalid phone number for ${selectedCountry.name}.`;
    }

    // Card Validation
    if (formData.paymentMethod === PaymentMethod.CARD) {
      if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) {
        newErrors.cardNumber = 'Valid 16-digit card number is required.';
      }
      if (!formData.expiryDate || !/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
        newErrors.expiryDate = 'Expiry date (MM/YY) is required.';
      }
      if (!formData.cvv || formData.cvv.length < 3) {
        newErrors.cvv = 'Valid CVV is required.';
      }
      if (!formData.cardHolderName) {
        newErrors.cardHolderName = 'Cardholder name is required.';
      }
    }

    // MFS Validation
    if (formData.paymentMethod === PaymentMethod.BKASH_NAGAD) {
      if (!formData.transactionId) {
        newErrors.transactionId = 'Transaction ID or Reference is required.';
      }
      if (!formData.senderPhone) {
        newErrors.senderPhone = 'Sender phone number is required.';
      } else if (!genericPhoneRegex.test(formData.senderPhone.replace(/\s/g, ''))) {
        newErrors.senderPhone = 'Please enter a valid phone number.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value: string) => {
    return value
      .replace(/[^0-9]/g, '')
      .replace(/^([2-9])$/g, '0$1')
      .replace(/^(1[3-9])$/g, '12')
      .replace(/^([0-1][0-2])([0-9]{2})$/g, '$1/$2')
      .substring(0, 5);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      const fullPhone = formData.phone.startsWith('+') ? formData.phone : selectedCountry.prefix + formData.phone.replace(/^0+/, '');
      
      const newBooking: Booking = {
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        customerName: formData.name,
        phone: fullPhone,
        email: formData.email,
        teamName: formData.teamName,
        note: formData.note,
        date: bookingData.date,
        slots: bookingData.slots,
        totalPrice: bookingData.totalPrice,
        status: BookingStatus.CONFIRMED,
        paymentMethod: formData.paymentMethod,
        transactionId: (formData.paymentMethod === PaymentMethod.BKASH_NAGAD || formData.paymentMethod === PaymentMethod.CARD) ? formData.transactionId || 'MOCK_TRX' : undefined,
        senderPhone: formData.paymentMethod === PaymentMethod.BKASH_NAGAD ? formData.senderPhone : undefined,
        createdAt: new Date().toISOString(),
        bookingCode: Math.floor(100000 + Math.random() * 900000).toString()
      };

      saveBooking(newBooking);
      bookingData.slots.forEach(s => removeHold(bookingData.date, s.id));
      
      sessionStorage.setItem('last_booking', JSON.stringify(newBooking));
      sessionStorage.removeItem('pending_booking');
      
      setLoading(false);
      navigate('/success');
    }, 1500);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <button 
          onClick={() => navigate('/booking')}
          className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 mb-8 font-medium transition-colors"
        >
          <ArrowLeft size={18} /> Back to Selection
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h1 className="text-2xl font-extrabold mb-8">Customer Details</h1>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <User size={16} /> Full Name <span className="text-red-500">*</span>
                    </label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Globe size={16} /> Country <span className="text-red-500">*</span>
                    </label>
                    <select 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={selectedCountry.code}
                      onChange={e => {
                        const country = COUNTRIES.find(c => c.code === e.target.value);
                        if (country) setSelectedCountry(country);
                        setErrors(prev => ({ ...prev, phone: undefined }));
                      }}
                    >
                      {COUNTRIES.map(c => (
                        <option key={c.code} value={c.code}>{c.name} ({c.prefix})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className={`text-sm font-bold flex items-center gap-2 ${errors.phone ? 'text-red-600' : 'text-gray-700'}`}>
                      <Phone size={16} /> Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                        {selectedCountry.prefix}
                      </span>
                      <input 
                        required
                        type="tel" 
                        className={`w-full bg-gray-50 border rounded-xl pl-16 pr-4 py-3 focus:ring-2 transition-all outline-none ${
                          errors.phone ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'
                        }`}
                        placeholder="1XXX XXXXXX"
                        value={formData.phone}
                        onChange={e => {
                          setFormData({...formData, phone: e.target.value});
                          if (errors.phone) setErrors(prev => ({ ...prev, phone: undefined }));
                        }}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-red-500 text-xs font-bold flex items-center gap-1 mt-1">
                        <AlertCircle size={12} /> {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Mail size={16} /> Email Address (Optional)
                    </label>
                    <input 
                      type="email" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Users size={16} /> Team Name (Optional)
                    </label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                      placeholder="e.g. The Lions FC"
                      value={formData.teamName}
                      onChange={e => setFormData({...formData, teamName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <StickyNote size={16} /> Special Instructions
                  </label>
                  <textarea 
                    rows={3}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 transition-all outline-none resize-none"
                    placeholder="Any specific requests for the management?"
                    value={formData.note}
                    onChange={e => setFormData({...formData, note: e.target.value})}
                  />
                </div>

                <div className="pt-8">
                  <h3 className="text-lg font-bold mb-6">Payment Method</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className={`cursor-pointer border-2 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all ${formData.paymentMethod === PaymentMethod.CASH ? 'border-emerald-600 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'}`}>
                      <input type="radio" name="payment" className="hidden" onChange={() => setFormData({...formData, paymentMethod: PaymentMethod.CASH})} checked={formData.paymentMethod === PaymentMethod.CASH} />
                      <div className={`p-3 rounded-full ${formData.paymentMethod === PaymentMethod.CASH ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        <Wallet size={20} />
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-sm">Pay at Venue</div>
                        <div className="text-[10px] text-gray-500">Cash/Card at door</div>
                      </div>
                    </label>

                    <label className={`cursor-pointer border-2 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all ${formData.paymentMethod === PaymentMethod.CARD ? 'border-emerald-600 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'}`}>
                      <input type="radio" name="payment" className="hidden" onChange={() => setFormData({...formData, paymentMethod: PaymentMethod.CARD})} checked={formData.paymentMethod === PaymentMethod.CARD} />
                      <div className={`p-3 rounded-full ${formData.paymentMethod === PaymentMethod.CARD ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        <CreditCard size={20} />
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-sm">Credit Card</div>
                        <div className="text-[10px] text-gray-500">Online Checkout</div>
                      </div>
                    </label>

                    <label className={`cursor-pointer border-2 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all ${formData.paymentMethod === PaymentMethod.BKASH_NAGAD ? 'border-emerald-600 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'}`}>
                      <input type="radio" name="payment" className="hidden" onChange={() => setFormData({...formData, paymentMethod: PaymentMethod.BKASH_NAGAD})} checked={formData.paymentMethod === PaymentMethod.BKASH_NAGAD} />
                      <div className={`p-3 rounded-full ${formData.paymentMethod === PaymentMethod.BKASH_NAGAD ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                        <Phone size={20} />
                      </div>
                      <div className="text-center">
                        <div className="font-bold text-sm">bKash/Nagad</div>
                        <div className="text-[10px] text-gray-500">Mobile Wallet</div>
                      </div>
                    </label>
                  </div>

                  {/* Card Specific Fields */}
                  {formData.paymentMethod === PaymentMethod.CARD && (
                    <div className="mt-6 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-start gap-3 text-emerald-800 text-xs mb-4">
                        <Info className="shrink-0" size={16} />
                        <p>Your payment information is encrypted and secure.</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <CardIcon size={12} /> Card Number
                          </label>
                          <input 
                            type="text" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.cardNumber ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            value={formData.cardNumber}
                            onChange={e => setFormData({...formData, cardNumber: formatCardNumber(e.target.value)})}
                          />
                          {errors.cardNumber && <p className="text-[10px] text-red-500 font-bold">{errors.cardNumber}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <CalendarDays size={12} /> Expiry Date
                          </label>
                          <input 
                            type="text" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.expiryDate ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="MM/YY"
                            maxLength={5}
                            value={formData.expiryDate}
                            onChange={e => setFormData({...formData, expiryDate: formatExpiryDate(e.target.value)})}
                          />
                          {errors.expiryDate && <p className="text-[10px] text-red-500 font-bold">{errors.expiryDate}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <Lock size={12} /> CVV
                          </label>
                          <input 
                            type="password" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.cvv ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="***"
                            maxLength={4}
                            value={formData.cvv}
                            onChange={e => setFormData({...formData, cvv: e.target.value.replace(/\D/g, '')})}
                          />
                          {errors.cvv && <p className="text-[10px] text-red-500 font-bold">{errors.cvv}</p>}
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <User size={12} /> Cardholder Name
                          </label>
                          <input 
                            type="text" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.cardHolderName ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="FULL NAME AS ON CARD"
                            value={formData.cardHolderName}
                            onChange={e => setFormData({...formData, cardHolderName: e.target.value.toUpperCase()})}
                          />
                          {errors.cardHolderName && <p className="text-[10px] text-red-500 font-bold">{errors.cardHolderName}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* MFS Specific Fields */}
                  {formData.paymentMethod === PaymentMethod.BKASH_NAGAD && (
                    <div className="mt-6 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-start gap-3 text-emerald-800 text-xs mb-4">
                        <Info className="shrink-0" size={16} />
                        <p>Please send <b>${bookingData.totalPrice}</b> to <b>01700-000000</b> (bKash/Nagad Personal) and provide details below.</p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <Phone size={12} /> Sender Number
                          </label>
                          <input 
                            type="tel" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.senderPhone ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="01XXXXXXXXX"
                            value={formData.senderPhone}
                            onChange={e => setFormData({...formData, senderPhone: e.target.value})}
                          />
                          {errors.senderPhone && <p className="text-[10px] text-red-500 font-bold">{errors.senderPhone}</p>}
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase text-emerald-700 tracking-wider flex items-center gap-1">
                            <Hash size={12} /> Transaction ID / Ref
                          </label>
                          <input 
                            type="text" 
                            className={`w-full bg-white border rounded-xl px-4 py-2.5 text-sm focus:ring-2 outline-none ${errors.transactionId ? 'border-red-300 ring-red-500' : 'border-emerald-200 ring-emerald-500'}`}
                            placeholder="Any transaction detail"
                            value={formData.transactionId}
                            onChange={e => setFormData({...formData, transactionId: e.target.value})}
                          />
                          {errors.transactionId && <p className="text-[10px] text-red-500 font-bold">{errors.transactionId}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  disabled={loading}
                  className="w-full mt-10 bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl font-bold text-xl shadow-xl shadow-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold mb-6">Order Details</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 text-sm">
                  <CalendarIcon size={16} className="text-gray-400" />
                  <span className="font-medium">{new Date(bookingData.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                {bookingData.slots.map(slot => (
                  <div key={slot.id} className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">{slot.startTime} - {slot.endTime}</span>
                    <span className="font-bold">${slot.price}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-50 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>${bookingData.totalPrice}</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-black text-2xl text-emerald-600">${bookingData.totalPrice}</span>
                </div>
              </div>

              <div className="mt-8 p-4 bg-emerald-50 rounded-xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                  <CheckCircle size={16} />
                </div>
                <div className="text-xs text-emerald-700 font-medium leading-tight">
                  Price match guarantee. No extra hidden charges.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
