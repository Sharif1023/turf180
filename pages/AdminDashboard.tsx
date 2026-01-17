
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  Users, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Clock, 
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { getBookings } from '../store';
import { BookingStatus } from '../types';

const AdminDashboard = () => {
  const bookings = getBookings();
  const today = new Date().toISOString().split('T')[0];
  
  const todayBookings = bookings.filter(b => b.date === today);
  
  // Exclude CANCELLED bookings from revenue metrics
  const revenueToday = todayBookings
    .filter(b => b.status !== BookingStatus.CANCELLED)
    .reduce((sum, b) => sum + b.totalPrice, 0);
    
  const totalBookings = bookings.length;
  
  const totalRevenue = bookings
    .filter(b => b.status !== BookingStatus.CANCELLED)
    .reduce((sum, b) => sum + b.totalPrice, 0);

  // Chart Data: Bookings by day of week (mock data for now)
  const data = [
    { name: 'Mon', count: 4 },
    { name: 'Tue', count: 7 },
    { name: 'Wed', count: 5 },
    { name: 'Thu', count: 12 },
    { name: 'Fri', count: 18 },
    { name: 'Sat', count: 25 },
    { name: 'Sun', count: 22 },
  ];

  const stats = [
    { label: "Today's Revenue", value: `$${revenueToday}`, icon: <DollarSign />, trend: "+12%", color: "emerald" },
    { label: "Bookings Today", value: todayBookings.length, icon: <Calendar />, trend: "+5%", color: "blue" },
    { label: "Total Users", value: "254", icon: <Users />, trend: "+18%", color: "indigo" },
    { label: "Growth", value: "32%", icon: <TrendingUp />, trend: "+4%", color: "orange" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500">Tracking performance for Elite Turf Arena</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                {React.cloneElement(stat.icon as React.ReactElement<any>, { size: 24 })}
              </div>
              <div className="flex items-center text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full">
                <ArrowUpRight size={12} /> {stat.trend}
              </div>
            </div>
            <div className="text-3xl font-black text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm font-medium text-gray-400 uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-8">Weekly Utilization</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                />
                <Area type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-8">Revenue Breakdown</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index > 4 ? '#10b981' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center">
          <h3 className="text-lg font-bold">Recent Activity</h3>
          <button className="text-emerald-600 font-bold text-sm">View All Activity</button>
        </div>
        <div className="divide-y divide-gray-50">
          {bookings.slice(-5).reverse().map((b, i) => (
            <div key={i} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${b.status === BookingStatus.CANCELLED ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500'}`}>
                  {b.customerName[0]}
                </div>
                <div>
                  <div className={`font-bold ${b.status === BookingStatus.CANCELLED ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{b.customerName}</div>
                  <div className="text-xs text-gray-400">{new Date(b.createdAt).toLocaleTimeString()} &bull; {b.slots.length} Slots &bull; {b.status}</div>
                </div>
              </div>
              <div className="text-right">
                <div className={`font-bold ${b.status === BookingStatus.CANCELLED ? 'text-gray-300' : 'text-emerald-600'}`}>{b.status === BookingStatus.CANCELLED ? '-' : '+'}${b.totalPrice}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-300">#{b.id}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
