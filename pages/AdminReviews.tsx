
import React, { useState, useEffect } from 'react';
import { 
  Trash2, 
  MessageSquare, 
  Star, 
  Search, 
  AlertCircle,
  Calendar,
  User,
  ExternalLink
} from 'lucide-react';
import { getReviews, deleteReview } from '../store';
import { Review } from '../types';

const AdminReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setReviews(getReviews());
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to remove this review? It will be permanently removed from the public site.")) {
      deleteReview(id);
      setReviews(getReviews());
    }
  };

  const filteredReviews = reviews.filter(r => 
    r.author.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.comment.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Manage Reviews</h1>
          <p className="text-gray-500">Monitor and moderate public player feedback.</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl flex items-center gap-2 text-emerald-700 text-sm font-bold">
          <Star size={18} fill="currentColor" /> {reviews.length} Total Reviews
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search reviews by player name or keyword..." 
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReviews.length > 0 ? filteredReviews.map((review) => (
            <div key={review.id} className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-lg transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                      {review.author[0]}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 flex items-center gap-2">
                        {review.author} 
                        {review.rating >= 4 && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase font-black">Top Player</span>}
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar size={12} /> {new Date(review.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(review.id)}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      fill={i < review.rating ? "#10b981" : "none"} 
                      className={i < review.rating ? "text-emerald-500" : "text-gray-200"} 
                    />
                  ))}
                </div>

                <div className="relative">
                  <p className="text-gray-600 text-sm leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-50 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">ID: {review.id}</span>
                <a href="/" target="_blank" className="text-emerald-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                  View On Site <ExternalLink size={10} />
                </a>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
                <MessageSquare size={40} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">No Reviews Found</h3>
                <p className="text-gray-400">Try adjusting your search criteria or wait for new feedback.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-amber-50 rounded-3xl p-6 border border-amber-100 flex items-start gap-4">
        <div className="bg-amber-100 p-2 rounded-xl text-amber-600">
          <AlertCircle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-amber-900">Moderation Guidelines</h4>
          <p className="text-sm text-amber-800 leading-relaxed mt-1">
            Remove reviews only if they contain offensive language, spam, or personal information. 
            Honest negative feedback helps you improve the turf services.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminReviews;
