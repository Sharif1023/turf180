
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle, 
  Download, 
  MapPin, 
  Phone, 
  Calendar as CalendarIcon, 
  ArrowRight,
  Share2,
  Printer
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Booking, PaymentMethod } from '../types';

const SuccessPage = () => {
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('last_booking');
    if (!data) {
      navigate('/');
      return;
    }
    setBooking(JSON.parse(data));
  }, [navigate]);

  if (!booking) return null;

  const downloadInvoice = () => {
    const doc = new jsPDF();
    const primaryColor = [16, 185, 129]; // Emerald 600

    // Header / Branding
    doc.setFillColor(248, 250, 252); // bg-gray-50
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Elite', 20, 25);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('Turf', 40, 25);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('PREMIUM SPORTS ARENA', 20, 32);

    // Invoice Meta
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE NO:', 140, 20);
    doc.setFont('helvetica', 'normal');
    doc.text(`#${booking.id}`, 170, 20);
    
    doc.setFont('helvetica', 'bold');
    doc.text('DATE:', 140, 25);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date().toLocaleDateString(), 170, 25);

    // Customer & Venue Info
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 50, 190, 50);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('BILL TO:', 20, 65);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(booking.customerName, 20, 72);
    doc.text(booking.phone, 20, 77);
    if (booking.teamName) doc.text(`Team: ${booking.teamName}`, 20, 82);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('VENUE:', 140, 65);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Elite Turf Arena', 140, 72);
    doc.text('Green Valley Complex', 140, 77);
    doc.text('Sector 45, NY', 140, 82);

    // Items Table Header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 100, 170, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('Description', 25, 106.5);
    doc.text('Date', 100, 106.5);
    doc.text('Amount', 170, 106.5);

    // Items Table Body
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    let y = 120;
    booking.slots.forEach((slot, index) => {
      doc.text(`Slot: ${slot.startTime} - ${slot.endTime}`, 25, y);
      doc.text(booking.date, 100, y);
      doc.text(`$${slot.price.toFixed(2)}`, 170, y);
      y += 10;
    });

    // Total Calculation
    doc.line(20, y + 5, 190, y + 5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('TOTAL PAID:', 130, y + 20);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(`$${booking.totalPrice.toFixed(2)}`, 170, y + 20);

    // Payment Information Section
    y += 40;
    doc.setDrawColor(241, 245, 249);
    doc.line(20, y - 5, 100, y - 5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('PAYMENT DETAILS', 20, y);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    
    let methodLabel = "";
    switch(booking.paymentMethod) {
      case PaymentMethod.BKASH_NAGAD: methodLabel = "bKash / Nagad"; break;
      case PaymentMethod.CARD: methodLabel = "Credit Card"; break;
      case PaymentMethod.CASH: methodLabel = "Cash at Venue"; break;
      default: methodLabel = booking.paymentMethod;
    }

    doc.text(`Payment Method: ${methodLabel}`, 20, y + 7);
    
    let currentDetailY = y + 7;
    if (booking.paymentMethod === PaymentMethod.BKASH_NAGAD) {
      currentDetailY += 5;
      doc.text(`Sender Number: ${booking.senderPhone || 'N/A'}`, 20, currentDetailY);
      currentDetailY += 5;
      doc.text(`Transaction ID: ${booking.transactionId || 'N/A'}`, 20, currentDetailY);
    } else if (booking.paymentMethod === PaymentMethod.CARD) {
      currentDetailY += 5;
      doc.text(`Transaction Ref: ${booking.transactionId || 'ONLINE_AUTH_1234'}`, 20, currentDetailY);
    }

    // Footer Info
    const footerY = 260;
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('BOOKING CODE:', 20, footerY);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(booking.bookingCode, 20, footerY + 8);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for playing at EliteTurf. See you on the pitch!', 105, 285, { align: 'center' });

    doc.save(`EliteTurf_Invoice_${booking.id}.pdf`);
  };

  return (
    <div className="bg-emerald-600 min-h-screen py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
          <div className="p-8 text-center bg-emerald-50 border-b border-emerald-100">
            <div className="w-20 h-20 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
              <CheckCircle size={40} />
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">Booking Confirmed!</h1>
            <p className="text-emerald-700 font-medium">Get your gear ready, champion.</p>
          </div>

          <div className="p-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-10 pb-10 border-b border-gray-100">
              <div className="text-center md:text-left space-y-2">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Booking ID</div>
                <div className="text-xl font-black text-gray-900">#{booking.id}</div>
              </div>
              <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200">
                <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center border text-gray-300">
                  <div className="grid grid-cols-4 gap-1 p-2">
                    {[...Array(16)].map((_, i) => (
                      <div key={i} className={`w-full h-4 ${Math.random() > 0.5 ? 'bg-gray-800' : 'bg-transparent'}`} />
                    ))}
                  </div>
                </div>
                <div className="text-center mt-3 text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Code: {booking.bookingCode}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <CalendarIcon size={18} className="text-emerald-500" /> Date & Time
                </h3>
                <div className="bg-gray-50 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-gray-800">{new Date(booking.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
                  <div className="text-sm text-gray-500">
                    {booking.slots.map(s => s.startTime).join(', ')}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <MapPin size={18} className="text-emerald-500" /> Venue Location
                </h3>
                <div className="bg-gray-50 p-4 rounded-xl space-y-1">
                  <div className="font-bold text-gray-800">Elite Turf Arena</div>
                  <div className="text-sm text-gray-500">Green Valley Complex, Sec 45</div>
                </div>
              </div>
            </div>

            {/* Displaying Payment Summary on Screen too */}
            <div className="mb-10 p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Payment Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 block">Method:</span>
                  <span className="font-bold text-gray-900">
                    {booking.paymentMethod === PaymentMethod.BKASH_NAGAD ? 'bKash / Nagad' : 
                     booking.paymentMethod === PaymentMethod.CARD ? 'Credit Card' : 'Cash at Venue'}
                  </span>
                </div>
                {booking.transactionId && (
                  <div>
                    <span className="text-gray-500 block">Transaction ID/Ref:</span>
                    <span className="font-mono text-gray-900 break-all">{booking.transactionId}</span>
                  </div>
                )}
                {booking.senderPhone && (
                  <div>
                    <span className="text-gray-500 block">Sender Number:</span>
                    <span className="font-bold text-gray-900">{booking.senderPhone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-8">
              <button 
                onClick={downloadInvoice}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-100"
              >
                <Download size={20} /> Download PDF Invoice
              </button>
              <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                <Share2 size={20} /> Share
              </button>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-100 text-center">
              <Link to="/" className="text-emerald-600 font-bold hover:underline inline-flex items-center gap-2">
                Return to Home <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-white/70 text-sm">
          Need help? Contact us at <b>+1 (555) 123-4567</b> or visit our help center.
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
