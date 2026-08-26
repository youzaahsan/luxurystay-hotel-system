import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { Star, MessageSquare, Plus } from 'lucide-react';

export const FeedbackPage: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  const loadFeedback = async () => {
    const res = await fetchApi('/feedback');
    if (res.success && res.feedbacks) setFeedbacks(res.feedbacks);
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/feedback', {
      method: 'POST',
      body: JSON.stringify({
        overallRating: rating,
        comments,
      }),
    });
    setShowModal(false);
    setComments('');
    loadFeedback();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Guest Voice</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Ratings & Reviews</h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-full btn-natural-primary text-xs uppercase flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Leave Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {feedbacks.map((fb) => (
          <div key={fb._id} className="natural-card p-6 space-y-3">
            <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-2">
              <span className="font-serif font-bold text-[#424B35]">{fb.guest?.name || 'Verified Guest'}</span>
              <div className="flex gap-0.5 text-[#D2691E]">
                {[...Array(fb.overallRating || 5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            </div>
            <p className="text-xs text-[#424B35] italic leading-relaxed">&ldquo;{fb.comments}&rdquo;</p>
            <div className="text-[10px] text-[#7A7D6D]">
              Submitted: {new Date(fb.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D1D1C6] shadow-2xl space-y-4"
          >
            <div className="border-b border-[#E5E5DE] pb-3 flex justify-between items-center">
              <h3 className="font-serif text-2xl font-bold text-[#424B35]">Submit Feedback</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Rating (1 to 5 Stars)</label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-2 rounded-xl transition-all ${
                      rating >= star ? 'bg-[#5A5A40] text-[#FEFEFB]' : 'bg-[#F5F5F0] text-[#7A7D6D]'
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Your Experience / Review</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Share your experience at LuxuryStay..."
                className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs"
                rows={4}
                required
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-1/2 py-2.5 rounded-full btn-natural-outline text-xs uppercase"
              >
                Cancel
              </button>
              <button type="submit" className="w-1/2 py-2.5 rounded-full btn-natural-primary text-xs uppercase">
                Publish Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
