import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, Star, MessageSquare, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const ReviewsFeedback = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [user]);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/reviews', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reviews/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (response.ok) {
        setReviews(reviews.map(r => r._id === id ? { ...r, status: newStatus } : r));
        if (selectedReview && selectedReview._id === id) {
          setSelectedReview({ ...selectedReview, status: newStatus });
        }
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Error updating review status:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const response = await fetch(`/api/reviews/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        if (response.ok) {
          setReviews(reviews.filter(r => r._id !== id));
        }
      } catch (error) {
        console.error('Error deleting review:', error);
      }
    }
  };

  const openReviewDetails = (review: any) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`h-4 w-4 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-stone-300'}`} 
          />
        ))}
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-stone-100 text-stone-800';
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = 
      review.userId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.productId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (ratingFilter === 'all') return matchesSearch;
    return matchesSearch && review.rating.toString() === ratingFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Reviews & Feedback</h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-stone-400" />
          </div>
          <input
            type="text"
            placeholder="Search reviews by user, product, or content..."
            className="block w-full pl-10 pr-3 py-2 border border-stone-300 rounded-lg leading-5 bg-stone-50 placeholder-stone-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-stone-400" />
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-stone-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-lg bg-stone-50"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Reviews Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700"></div>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm border border-stone-100 text-center">
          <MessageSquare className="h-12 w-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-900">No reviews found</h3>
          <p className="text-stone-500 mt-1">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <div key={review._id} className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col h-full hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-500 font-bold">
                    {review.userId.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-stone-900">{review.userId.name}</p>
                    <p className="text-xs text-stone-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(review.status)}`}>
                  {review.status}
                </span>
              </div>
              
              <div className="mb-3">
                {renderStars(review.rating)}
              </div>
              
              <div className="flex-grow">
                <p className="text-sm font-medium text-stone-900 mb-1">Product: {review.productId.name}</p>
                <p className="text-sm text-stone-600 line-clamp-3 italic">"{review.comment}"</p>
              </div>
              
              <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between items-center">
                <button 
                  onClick={() => openReviewDetails(review)}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                  Review Details
                </button>
                <button 
                  onClick={() => handleDelete(review._id)}
                  className="text-stone-400 hover:text-red-600 transition-colors"
                  title="Delete Review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-stone-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                  Review Moderation
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-stone-400 hover:text-stone-500 p-1 rounded-full hover:bg-stone-100 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Product Info */}
                <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-xl border border-stone-200">
                  <div className="h-16 w-16 rounded-lg overflow-hidden bg-stone-200 flex-shrink-0">
                    {selectedReview.productId.image ? (
                      <img src={selectedReview.productId.image} alt={selectedReview.productId.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-stone-400">No Img</div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-stone-500 font-medium">Reviewing Product</p>
                    <p className="text-lg font-bold text-stone-900">{selectedReview.productId.name}</p>
                  </div>
                </div>

                {/* Review Content */}
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 bg-stone-200 rounded-full flex items-center justify-center text-stone-600 font-bold text-sm">
                        {selectedReview.userId.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-stone-900">{selectedReview.userId.name}</p>
                        <p className="text-xs text-stone-500">{selectedReview.userId.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {renderStars(selectedReview.rating)}
                      <p className="text-xs text-stone-500 mt-1">{new Date(selectedReview.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-white border border-stone-200 rounded-lg shadow-inner">
                    <p className="text-stone-700 italic leading-relaxed">"{selectedReview.comment}"</p>
                  </div>
                </div>

                {/* Current Status */}
                <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-sm font-medium text-stone-700">Current Status:</span>
                  <span className={`px-3 py-1 inline-flex text-sm leading-5 font-bold rounded-full capitalize ${getStatusColor(selectedReview.status)}`}>
                    {selectedReview.status}
                  </span>
                </div>
              </div>
              
              <div className="px-6 py-4 border-t border-stone-200 flex justify-end gap-3 bg-stone-50 rounded-b-2xl">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white border border-stone-300 text-stone-700 rounded-lg font-medium hover:bg-stone-50 transition-colors shadow-sm"
                >
                  Cancel
                </button>
                {selectedReview.status !== 'rejected' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedReview._id, 'rejected')}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors flex items-center gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                )}
                {selectedReview.status !== 'approved' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedReview._id, 'approved')}
                    className="px-4 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition-colors shadow-sm flex items-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReviewsFeedback;
