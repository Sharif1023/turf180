
import React, { useState } from 'react';
import { Search, Phone, Calendar as CalendarIcon, Clock, ArrowRight, Hash, CreditCard, Wallet } from 'lucide-react';
import { getBookings } from '../store';
import { Booking, BookingStatus, PaymentMethod } from '../types';

const LookupPage = () => {
  const [phone, setPhone] = useState('');
  const [results, setResults] = useState<Booking[] | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    
    const bookings = getBookings();
    // Search by partial phone match or ID
    const found = bookings.filter(b => b.phone.includes(phone) || b.id.toLowerCase().includes(phone.toLowerCase()))
      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setResults(found);
    setSearched(true);
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CARD: return <CreditCard size={12} />;
      case PaymentMethod.BKASH_NAGAD: return <Phone size={12} />;
      case PaymentMethod.CASH: return <Wallet size={12} />;
      default: return <Hash size={12} />;
    }
  };

  const getPaymentLabel = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CARD: return 'Credit Card';
      case PaymentMethod.BKASH_NAGAD: return 'bKash / Nagad';
      case PaymentMethod.CASH: return 'Cash at Venue';
      default: return method;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-gray-900 mb-4">Find Your Booking</h1>
          <p className="text-gray-500 text-lg">Enter your registered phone number or Booking ID to see your details.</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Phone number or Booking ID..." 
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
              />
            </div>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all">
              <Search size={20} /> Search
            </button>
          </form>
        </div>

        {searched && (
          <div className="space-y-6">
            {results && results.length > 0 ? (
              results.map(booking => (
                <div key={booking.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group hover:border-emerald-200 transition-all">
                  <div className="flex gap-4 flex-1">
                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
                      <CalendarIcon size={24} />
                    </div>
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-lg text-gray-900">#{booking.id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          booking.status === BookingStatus.CONFIRMED ? 'bg-emerald-100 text-emerald-700' : 
                          booking.status === BookingStatus.CANCELLED ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="text-gray-900 font-bold">{new Date(booking.date).toLocaleDateString(undefined, { dateStyle: 'full' })}</div>
                        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                          <Clock size={12} />
                          {booking.slots.map(s => s.startTime).join(', ')}
                        </div>
                      </div>

                      {/* Payment Details Section */}
                      <div className="pt-2 flex flex-wrap gap-3">
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                          <span className="text-gray-400">{getPaymentIcon(booking.paymentMethod)}</span>
                          <span className="text-[10px] font-bold text-gray-600 uppercase tracking-tight">
                            {getPaymentLabel(booking.paymentMethod)}
                          </span>
                        </div>
                        {booking.transactionId && (
                          <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                            <Hash size={10} className="text-emerald-500" />
                            <span className="text-[10px] font-bold text-emerald-700 font-mono">
                              Ref: {booking.transactionId}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                    <div className="text-right flex-1 md:flex-none">
                      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">Total Amount</div>
                      <div className="text-xl font-black text-emerald-600">${booking.totalPrice}</div>
                    </div>
                    <button 
                      onClick={() => {
                        sessionStorage.setItem('last_booking', JSON.stringify(booking));
                        window.location.hash = '/success';
                      }}
                      className="p-3 bg-gray-50 hover:bg-emerald-600 text-gray-400 hover:text-white rounded-xl transition-all"
                      title="View & Download Invoice"
                    >
                      <ArrowRight size={20} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="text-gray-300" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">No Bookings Found</h3>
                <p className="text-gray-400 text-sm">We couldn't find any bookings associated with this input.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LookupPage;
