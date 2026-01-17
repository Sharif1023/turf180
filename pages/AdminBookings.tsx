
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  MoreVertical, 
  Check, 
  X as XIcon, 
  ChevronRight,
  Calendar as CalendarIcon,
  Phone,
  Clock,
  Trash2,
  AlertCircle,
  Hash
} from 'lucide-react';
import { getBookings, updateBookingStatus, deleteBooking, getHolds, removeHold } from '../store';
import { Booking, BookingStatus, Hold, PaymentMethod } from '../types';

const AdminBookings = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<BookingStatus | 'ALL' | 'HOLDS'>('ALL');
  const [bookings, setBookings] = useState(getBookings());
  const [holds, setHolds] = useState(getHolds());

  useEffect(() => {
    const interval = setInterval(() => {
      setHolds(getHolds());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.phone.includes(searchTerm) || 
                          b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.transactionId && b.transactionId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filter === 'ALL' || b.status === filter;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    if (dateA !== dateB) return dateA - dateB;
    const timeA = a.slots[0]?.startTime || '';
    const timeB = b.slots[0]?.startTime || '';
    return timeA.localeCompare(timeB);
  });

  const handleStatusUpdate = (id: string, status: BookingStatus) => {
    updateBookingStatus(id, status);
    setBookings(getBookings());
  };

  const handleDeleteBooking = (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this booking record?')) {
      deleteBooking(id);
      setBookings(getBookings());
    }
  };

  const handleClearHold = (date: string, slotId: string) => {
    removeHold(date, slotId);
    setHolds(getHolds());
  };

  const handleExportCSV = () => {
    if (filteredBookings.length === 0) {
      alert("No data available to export.");
      return;
    }

    const headers = [
      "Booking ID", 
      "Customer Name", 
      "Phone", 
      "Email", 
      "Date", 
      "Slots", 
      "Total Price", 
      "Status", 
      "Payment Method", 
      "Transaction ID", 
      "Created At"
    ];

    const rows = filteredBookings.map(b => [
      b.id,
      b.customerName,
      b.phone,
      b.email || 'N/A',
      b.date,
      b.slots.map(s => `${s.startTime}-${s.endTime}`).join('; '),
      b.totalPrice,
      b.status,
      b.paymentMethod,
      b.transactionId || 'N/A',
      new Date(b.createdAt).toLocaleString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(val => `"${val}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `EliteTurf_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Manage Bookings</h1>
          <p className="text-gray-500">Total {bookings.length} reservations found</p>
        </div>
        <div className="w-full sm:w-auto flex gap-3">
          <button 
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all active:scale-95"
          >
            <Download size={18} /> Export List
          </button>
        </div>
      </div>

      {holds.length > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-amber-800">
            <AlertCircle size={20} className="shrink-0" />
            <span className="text-sm font-bold">There are {holds.length} active pending holds in the system.</span>
          </div>
          <button 
            onClick={() => setFilter('HOLDS')}
            className="text-amber-900 font-bold text-xs underline underline-offset-4"
          >
            Review Holds
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 p-4 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search bookings..." 
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
            {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED', 'HOLDS'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          {filter === 'HOLDS' ? (
            <div className="space-y-4">
               {/* Mobile/Card View for Holds on Small Screens */}
               <div className="lg:hidden space-y-3">
                {holds.length > 0 ? holds.map((h) => (
                  <div key={h.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="font-bold text-gray-900">{h.date}</div>
                      <div className="text-amber-600 font-bold text-xs bg-amber-50 px-2 py-1 rounded">
                        {Math.max(0, Math.ceil((h.expiresAt - Date.now()) / 1000 / 60))}m left
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock size={14} /> {h.slotId}
                    </div>
                    <button 
                      onClick={() => handleClearHold(h.date, h.slotId)}
                      className="w-full py-2.5 bg-red-50 text-red-600 rounded-lg text-xs font-black flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} /> RELEASE SLOT
                    </button>
                  </div>
                )) : <div className="text-center py-10 text-gray-400 text-sm italic">No active holds</div>}
               </div>

               {/* Table View for Holds on Desktop Screens */}
               <table className="hidden lg:table w-full text-left">
                <thead>
                  <tr className="border-b border-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <th className="pb-4 pl-4">Date</th>
                    <th className="pb-4">Slot</th>
                    <th className="pb-4">Expires In</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {holds.map((h) => (
                    <tr key={h.id} className="group hover:bg-gray-50 transition-colors">
                      <td className="py-6 pl-4 font-bold text-gray-900">{h.date}</td>
                      <td className="py-6 flex items-center gap-2 text-gray-600">
                        <Clock size={14} /> {h.slotId}
                      </td>
                      <td className="py-6 text-amber-600 font-bold text-sm">
                        {Math.max(0, Math.ceil((h.expiresAt - Date.now()) / 1000 / 60))} mins
                      </td>
                      <td className="py-6 pr-4 text-right">
                        <button 
                          onClick={() => handleClearHold(h.date, h.slotId)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold ml-auto"
                        >
                          <Trash2 size={16} /> Release Slot
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mobile/Card View for Bookings */}
              <div className="lg:hidden space-y-4">
                {filteredBookings.length > 0 ? filteredBookings.map((b) => (
                  <div key={b.id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-4 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${b.status === BookingStatus.CANCELLED ? 'bg-red-100 text-red-500' : 'bg-emerald-100 text-emerald-700'}`}>
                          {b.customerName[0]}
                        </div>
                        <div>
                          <div className={`font-bold ${b.status === BookingStatus.CANCELLED ? 'text-gray-400' : 'text-gray-900'}`}>{b.customerName}</div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase">#{b.id} &bull; {b.phone}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${
                        b.status === BookingStatus.CONFIRMED ? 'bg-emerald-100 text-emerald-700' : 
                        b.status === BookingStatus.CANCELLED ? 'bg-red-100 text-red-700' : 'bg-white text-gray-700 border border-gray-200'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-white p-3 rounded-xl border border-gray-100">
                      <div>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Date & Time</div>
                        <div className="text-xs font-bold text-gray-800">{new Date(b.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                        <div className="text-[10px] text-emerald-600 font-bold">{b.slots.map(s => s.startTime).join(', ')}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Payment</div>
                        <div className="text-xs font-black text-gray-900">${b.totalPrice}</div>
                        <div className="text-[9px] font-bold text-gray-500">{b.paymentMethod}</div>
                      </div>
                    </div>

                    {b.transactionId && (
                      <div className="text-[10px] font-mono bg-white px-3 py-2 rounded-lg border border-gray-100 text-gray-500 break-all">
                        TRX: {b.transactionId}
                      </div>
                    )}

                    <div className="flex gap-2 pt-2 border-t border-gray-200">
                      {b.status !== BookingStatus.CONFIRMED && (
                        <button 
                          onClick={() => handleStatusUpdate(b.id, BookingStatus.CONFIRMED)}
                          className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-black"
                        >
                          CONFIRM
                        </button>
                      )}
                      {b.status !== BookingStatus.CANCELLED && (
                        <button 
                          onClick={() => handleStatusUpdate(b.id, BookingStatus.CANCELLED)}
                          className="flex-1 py-2 bg-white border border-red-200 text-red-500 rounded-lg text-xs font-black"
                        >
                          CANCEL
                        </button>
                      )}
                      {b.status === BookingStatus.CANCELLED && (
                        <button 
                          onClick={() => handleDeleteBooking(b.id)}
                          className="flex-1 py-2 bg-red-600 text-white rounded-lg text-xs font-black"
                        >
                          DELETE
                        </button>
                      )}
                    </div>
                  </div>
                )) : <div className="text-center py-20 text-gray-400 text-sm">No matching bookings</div>}
              </div>

              {/* Desktop Table View */}
              <table className="hidden lg:table w-full text-left">
                <thead>
                  <tr className="border-b border-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <th className="pb-4 pl-4">Booking Info</th>
                    <th className="pb-4">Schedule</th>
                    <th className="pb-4">Payment & TRX</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="group hover:bg-gray-50 transition-colors">
                      <td className="py-6 pl-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${b.status === BookingStatus.CANCELLED ? 'bg-red-50 text-red-400' : 'bg-emerald-100 text-emerald-700'}`}>
                            {b.customerName[0]}
                          </div>
                          <div>
                            <div className={`font-bold ${b.status === BookingStatus.CANCELLED ? 'text-gray-400' : 'text-gray-900'}`}>{b.customerName}</div>
                            <div className="text-[10px] text-gray-400 font-medium">#{b.id} &bull; {b.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-6">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                            <CalendarIcon size={14} className="text-gray-400" />
                            {new Date(b.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </div>
                          <div className="text-[10px] font-bold text-gray-400 flex items-center gap-2 uppercase">
                            {b.slots.map(s => s.startTime).join(', ')}
                          </div>
                        </div>
                      </td>
                      <td className="py-6">
                        <div className={`font-bold ${b.status === BookingStatus.CANCELLED ? 'text-gray-300 line-through' : 'text-gray-900'}`}>${b.totalPrice}</div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">{b.paymentMethod}</span>
                          {b.transactionId && (
                            <div className="flex items-center gap-1 text-[9px] text-gray-500 font-bold bg-gray-100 px-1.5 py-0.5 rounded mt-1">
                              <Hash size={8} /> {b.transactionId}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-6">
                        <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${
                          b.status === BookingStatus.CONFIRMED ? 'bg-emerald-100 text-emerald-700' : 
                          b.status === BookingStatus.CANCELLED ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-6 pr-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {b.status !== BookingStatus.CONFIRMED && (
                            <button 
                              onClick={() => handleStatusUpdate(b.id, BookingStatus.CONFIRMED)}
                              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Confirm">
                              <Check size={18} />
                            </button>
                          )}
                          {b.status !== BookingStatus.CANCELLED && (
                            <button 
                              onClick={() => handleStatusUpdate(b.id, BookingStatus.CANCELLED)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Cancel">
                              <XIcon size={18} />
                            </button>
                          )}
                          {b.status === BookingStatus.CANCELLED && (
                            <button 
                              onClick={() => handleDeleteBooking(b.id)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="Delete Permanent">
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;
