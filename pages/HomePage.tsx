
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Trophy, 
  Users, 
  Zap, 
  ShieldCheck, 
  Star, 
  ChevronRight,
  ArrowRight,
  Coffee,
  Wind,
  MessageSquare,
  X,
  Send,
  ChevronLeft
} from 'lucide-react';
import { getReviews, saveReview, getSettings } from '../store';
import { Review, HomeContent, TurfSettings } from '../types';

const ICON_MAP: Record<string, any> = {
  Zap,
  ShieldCheck,
  Users,
  Coffee,
  Wind,
  Trophy,
  Star,
  MessageSquare
};

const PricingGallerySlider = ({ images }: { images: string[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [images]);

  if (!images || images.length === 0) return null;

  return (
    <div className="flex-1 relative h-[400px] w-full overflow-hidden rounded-2xl shadow-2xl group">
      <div className="bg-emerald-600 rounded-3xl absolute -inset-4 transform -rotate-2 z-0" />
      <div className="relative z-10 w-full h-full overflow-hidden rounded-2xl">
        {images.map((img, idx) => (
          <img 
            key={idx}
            src={img} 
            alt={`Gallery ${idx}`} 
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
              idx === currentIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        ))}
      </div>
      
      {images.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {images.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/60'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const HomePage = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<TurfSettings>(getSettings());
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ author: '', comment: '', rating: 5 });
  
  // Carousel state
  const [activeIndex, setActiveIndex] = useState(0);
  // Fix: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout to resolve "Cannot find namespace 'NodeJS'" error
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setReviews(getReviews());
    setSettings(getSettings());
  }, []);

  useEffect(() => {
    if (reviews.length > 2) {
      timerRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % reviews.length);
      }, 5000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [reviews.length]);

  const handleAmenitiesClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const element = document.getElementById('amenities');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.author || !newReview.comment) return;

    const review: Review = {
      id: Math.random().toString(36).substr(2, 9),
      author: newReview.author,
      comment: newReview.comment,
      rating: newReview.rating,
      date: new Date().toISOString()
    };

    saveReview(review);
    const updatedReviews = getReviews();
    setReviews(updatedReviews);
    setIsReviewModalOpen(false);
    setNewReview({ author: '', comment: '', rating: 5 });
    if (updatedReviews.length > 2 && !timerRef.current) {
        setActiveIndex(0);
    }
  };

  const getTranslateX = () => {
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      if (reviews.length <= 2) return '0%';
      return `-${activeIndex * 50}%`; 
    } else {
      if (reviews.length <= 3) return '0%';
      return `-${activeIndex * (100 / 3)}%`; 
    }
  };

  const content = settings.homeContent;

  return (
    <div className="space-y-0 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={content.heroImageUrl} 
            alt="Hero" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-white">
          <div className="max-w-3xl">
            <span className="inline-block bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-6 tracking-wider uppercase">
              {content.heroBadge}
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
              {content.heroTitle}
            </h1>
            <p className="text-xl text-gray-300 mb-10 max-w-xl">
              {content.heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/booking" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg inline-flex items-center justify-center gap-2 transition-all transform hover:scale-105">
                Book Your Slot Now <ArrowRight size={20} />
              </Link>
              <a 
                href="#amenities" 
                onClick={handleAmenitiesClick}
                className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white px-8 py-4 rounded-xl font-bold text-lg inline-flex items-center justify-center gap-2 transition-all"
              >
                Explore Amenities
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-white border-b py-6 md:py-10">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center gap-2 sm:gap-4 overflow-x-auto">
            {content.stats.map(stat => (
              <div key={stat.id} className="text-center min-w-[70px] flex-1">
                <div className="text-lg md:text-3xl font-bold text-gray-900 mb-0.5">{stat.value}</div>
                <div className="text-[10px] md:text-sm text-gray-500 font-medium whitespace-nowrap uppercase tracking-tighter md:tracking-normal">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities Section */}
      <section id="amenities" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">World-Class Experience</h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-16">
            Everything you need for a perfect match day. We've thought of every detail to ensure you focus solely on your game.
          </p>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 text-left">
            {content.amenities.map((item) => {
              const Icon = ICON_MAP[item.icon] || Zap;
              return (
                <div key={item.id} className="bg-white p-4 md:p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                  <div className="mb-4 bg-gray-50 w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                    <Icon className="text-emerald-500" />
                  </div>
                  <h3 className="text-sm md:text-lg font-bold text-gray-900 mb-1 md:mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-[10px] md:text-sm leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Teaser with Image Gallery Slider */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 space-y-8">
              <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight">
                {content.pricingTitle}
              </h2>
              <p className="text-lg text-gray-600">
                {content.pricingDesc}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-emerald-100 bg-emerald-50 p-6 rounded-2xl">
                  <div className="text-sm font-bold text-emerald-700 mb-1 uppercase tracking-wider">Weekdays</div>
                  <div className="text-3xl font-extrabold text-gray-900">${Math.min(...settings.customSlots.map(s => s.basePrice))} / Hour</div>
                  <div className="text-xs text-emerald-600 mt-1">Starting price</div>
                </div>
                <div className="border border-indigo-100 bg-indigo-50 p-6 rounded-2xl">
                  <div className="text-sm font-bold text-indigo-700 mb-1 uppercase tracking-wider">Weekends</div>
                  <div className="text-3xl font-extrabold text-gray-900">${Math.round(Math.min(...settings.customSlots.map(s => s.basePrice)) * settings.fridayMultiplier)} / Hour</div>
                  <div className="text-xs text-indigo-600 mt-1">Prime time slots</div>
                </div>
              </div>

              <Link to="/booking" className="inline-flex items-center gap-2 font-bold text-emerald-600 group">
                View Availability <ChevronRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <PricingGallerySlider images={content.pricingGallery} />
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-24 bg-gray-900 text-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="text-left">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Loved by Athletes</h2>
              <div className="flex items-center gap-4">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={20} fill="#10b981" className="text-emerald-500" />)}
                </div>
                <p className="text-gray-400">Join over {reviews.length * 10}+ happy players in our community.</p>
              </div>
            </div>
            <button 
              onClick={() => setIsReviewModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all"
            >
              <MessageSquare size={20} /> Write a Review
            </button>
          </div>

          <div className="relative">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-700 ease-in-out" 
                style={{ transform: `translateX(${getTranslateX()})` }}
              >
                {[...reviews, ...reviews.slice(0, 3)].map((review, idx) => (
                  <div key={`${review.id}-${idx}`} className="w-1/2 md:w-1/3 flex-shrink-0 px-2 md:px-4">
                    <div className="bg-white/5 border border-white/10 p-4 md:p-8 rounded-2xl backdrop-blur-sm h-full flex flex-col justify-between">
                      <div>
                        <div className="flex gap-0.5 md:gap-1 mb-2 md:mb-4">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} fill={i < review.rating ? "#10b981" : "none"} className={i < review.rating ? "text-emerald-500" : "text-gray-600"} />
                          ))}
                        </div>
                        <p className="text-gray-300 italic mb-4 md:mb-6 text-[10px] md:text-sm line-clamp-4 md:line-clamp-none">"{review.comment}"</p>
                      </div>
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-xs md:text-base">
                          {review.author[0]}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-[10px] md:text-sm truncate">{review.author}</h4>
                          <div className="text-[8px] md:text-xs text-gray-500">
                            {new Date(review.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-extrabold text-center mb-16">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {content.faqs.map((faq) => (
              <div key={faq.id} className="border-b border-gray-100 pb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-emerald-600 text-white relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-6">Ready to Kick Off?</h2>
          <p className="text-emerald-100 mb-10 text-xl max-w-2xl mx-auto">
            Book your next game in under a minute. Secure payment, instant confirmation.
          </p>
          <Link to="/booking" className="bg-white text-emerald-700 hover:bg-gray-100 px-10 py-4 rounded-xl font-black text-lg shadow-xl inline-block transition-transform hover:-translate-y-1">
            CLAIM YOUR SLOT
          </Link>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2" />
      </section>

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 relative shadow-2xl animate-in slide-in-from-bottom duration-300">
            <button 
              onClick={() => setIsReviewModalOpen(false)}
              className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={20} className="text-gray-400" />
            </button>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={32} />
              </div>
              <h3 className="text-2xl font-black text-gray-900">Write a Review</h3>
              <p className="text-gray-500">Tell the community about your experience.</p>
            </div>
            
            <form onSubmit={handleReviewSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Full Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="John Doe"
                  value={newReview.author}
                  onChange={e => setNewReview({...newReview, author: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      key={star}
                      type="button"
                      onClick={() => setNewReview({...newReview, rating: star})}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star 
                        size={28} 
                        fill={star <= newReview.rating ? "#10b981" : "none"} 
                        className={star <= newReview.rating ? "text-emerald-500" : "text-gray-300"} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Your Feedback</label>
                <textarea 
                  required
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                  placeholder="How was the turf quality? The lights?"
                  value={newReview.comment}
                  onChange={e => setNewReview({...newReview, comment: e.target.value})}
                />
              </div>

              <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-100">
                Post Review <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
