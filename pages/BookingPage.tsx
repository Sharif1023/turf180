
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Info,
  Check,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { generateSlots, getBookings, getHolds, addHold, getSettings } from '../store';
import { Slot, BookingStatus } from '../types';

const BookingPage = () => {
  const navigate = useNavigate();
  const settings = getSettings();
  
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedSlots, setSelectedSlots] = useState<Slot[]>([]);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);
  const [bookings, setBookings] = useState(getBookings());
  const [holds, setHolds] = useState(getHolds());

  useEffect(() => {
    // Refresh availability
    const slots = generateSlots(selectedDate);
    setAvailableSlots(slots);
    setBookings(getBookings());
    setHolds(getHolds());
    setSelectedSlots([]); // Reset selection on date change
  }, [selectedDate]);

  const isBooked = (slotId: string) => {
    return bookings.some(b => b.date === selectedDate && b.status === BookingStatus.CONFIRMED && b.slots.some(s => s.id === slotId));
  };

  const isHeld = (slotId: string) => {
    return holds.some(h => h.date === selectedDate && h.slotId === slotId);
  };

  const toggleSlotSelection = (slot: Slot) => {
    if (isBooked(slot.id) || isHeld(slot.id)) return;
    
    setSelectedSlots(prev => {
      const isSelected = prev.find(s => s.id === slot.id);
      if (isSelected) {
        return prev.filter(s => s.id !== slot.id);
      } else {
        return [...prev, slot];
      }
    });
  };

  const totalPrice = selectedSlots.reduce((sum, s) => sum + s.price, 0);

  const handleCheckout = () => {
    if (selectedSlots.length === 0) return;
    
    // Hold selected slots
    selectedSlots.forEach(slot => {
      addHold(selectedDate, slot.id);
    });

    // Save current selection to session storage for checkout
    sessionStorage.setItem('pending_booking', JSON.stringify({
      date: selectedDate,
      slots: selectedSlots,
      totalPrice
    }));

    navigate('/checkout');
  };

  // Date Pagination
  const shiftDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    
    const minDate = new Date();
    minDate.setHours(0,0,0,0);
    
    if (current < minDate) return;
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">Select Your Slot</h1>
              <p className="text-gray-500">Pick a date and choose one or more available slots.</p>
            </div>
            
            <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border">
              <button 
                onClick={() => shiftDate(-1)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-30"
                disabled={selectedDate === new Date().toISOString().split('T')[0]}
              >
                <ChevronLeft size={20} />
              </button>
              <div className="text-sm font-bold w-40 text-center flex flex-col">
                <span className="text-emerald-600">
                  {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' })}
                </span>
                <span className="text-gray-900">
                  {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <button 
                onClick={() => shiftDate(1)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Slot Grid */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-bold">Availability Grid</h3>
                  <div className="flex gap-4 text-xs font-semibold text-gray-500">
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-white border border-gray-200 rounded" /> Available</div>
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-amber-100 border border-amber-200 rounded" /> Pending</div>
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-100 border border-red-200 rounded" /> Booked</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {availableSlots.map(slot => {
                    const booked = isBooked(slot.id);
                    const held = isHeld(slot.id);
                    const selected = selectedSlots.some(s => s.id === slot.id);
                    
                    let statusClass = "bg-white border-gray-200 hover:border-emerald-500 hover:shadow-md";
                    if (booked) statusClass = "bg-red-50 border-red-100 cursor-not-allowed opacity-60";
                    else if (held) statusClass = "bg-amber-50 border-amber-100 cursor-not-allowed opacity-70";
                    else if (selected) statusClass = "bg-emerald-600 border-emerald-600 text-white shadow-emerald-200 shadow-lg scale-105 z-10";

                    return (
                      <button
                        key={slot.id}
                        disabled={booked || held}
                        onClick={() => toggleSlotSelection(slot)}
                        className={`p-4 border rounded-2xl flex flex-col items-center gap-1 transition-all group ${statusClass}`}
                      >
                        <Clock size={16} className={selected ? 'text-emerald-100' : 'text-gray-400 group-hover:text-emerald-500'} />
                        <span className="font-bold text-sm">{slot.startTime}</span>
                        <span className={`text-[10px] font-medium uppercase tracking-tight ${selected ? 'text-emerald-100' : 'text-gray-400'}`}>
                          {booked ? 'Occupied' : held ? 'Hold' : `$${slot.price}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-10 p-4 bg-blue-50 rounded-2xl flex gap-3 text-blue-700 text-sm">
                  <Info className="shrink-0" size={18} />
                  <p>Standard slot duration is <b>{settings.slotDuration} minutes</b>. You can select multiple consecutive slots for a longer session.</p>
                </div>
              </div>
            </div>

            {/* Summary Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 sticky top-24">
                <h3 className="text-xl font-bold mb-6">Booking Summary</h3>
                
                {selectedSlots.length > 0 ? (
                  <>
                    <div className="space-y-4 mb-8">
                      {selectedSlots.map(slot => (
                        <div key={slot.id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-800">{slot.startTime} - {slot.endTime}</span>
                            <span className="text-gray-500 text-xs">{new Date(selectedDate).toLocaleDateString()}</span>
                          </div>
                          <span className="font-bold text-emerald-600">${slot.price}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center mb-8 bg-gray-50 p-4 rounded-xl">
                      <span className="text-gray-500 font-medium">Total Amount</span>
                      <span className="text-2xl font-black text-emerald-600">${totalPrice}</span>
                    </div>

                    <button 
                      onClick={handleCheckout}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all"
                    >
                      Proceed to Checkout <ChevronRight size={20} />
                    </button>
                  </>
                ) : (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="text-gray-300" size={24} />
                    </div>
                    <p className="text-gray-400 text-sm">Please select at least one slot from the grid to continue.</p>
                  </div>
                )}
                
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-xs text-gray-500">
                      <Check size={14} className="text-emerald-500" /> Free drinking water
                    </li>
                    <li className="flex items-center gap-3 text-xs text-gray-500">
                      <Check size={14} className="text-emerald-500" /> Bibs & football provided
                    </li>
                    <li className="flex items-center gap-3 text-xs text-gray-500">
                      <AlertCircle size={14} className="text-amber-500" /> No metal studs allowed
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
