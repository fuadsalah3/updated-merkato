import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ThumbsUp, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { useToast } from '../ui/Toast';
import { getProductReviews, createReview, markReviewHelpful } from '../../services/reviewApi';
import Button from '../ui/Button';
import { clsx } from '../../utils/cn';

const ProductReviews = ({ productId }) => {
  const { user, isAuthenticated, refreshProducts } = useApp();
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const loadReviews = async () => {
    try {
      const response = await getProductReviews(productId);
      setReviews(response.data || []);
    } catch (error) {
      console.error('Load reviews error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to write a review');
      return;
    }

    if (!formData.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    try {
      setSubmitting(true);
      await createReview({
        productId,
        rating: formData.rating,
        comment: formData.comment,
      });
      
      toast.success('Review submitted successfully!');
      setFormData({ rating: 5, comment: '' });
      setShowForm(false);
      loadReviews();
      
      // Refresh products to update review count
      if (refreshProducts) {
        await refreshProducts();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId) => {
    try {
      await markReviewHelpful(reviewId);
      toast.success('Thank you for your feedback!');
      loadReviews();
    } catch (error) {
      console.error('Mark helpful error:', error);
    }
  };

  const renderStars = (rating, interactive = false, onRate = null) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onRate && onRate(star)}
            disabled={!interactive}
            className={clsx(
              'transition-colors',
              interactive && 'hover:text-yellow-400 cursor-pointer'
            )}
          >
            <Star
              className={clsx(
                'h-5 w-5',
                star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
              )}
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink-500">Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black">Customer Reviews</h2>
        {isAuthenticated && !showForm && (
          <Button onClick={() => setShowForm(true)} size="sm">
            Write a Review
          </Button>
        )}
      </div>

      {/* Review Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-6 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
          >
            <h3 className="font-bold mb-4">Write Your Review</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Your Rating</label>
                {renderStars(formData.rating, true, (rating) => setFormData({ ...formData, rating }))}
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Your Review</label>
                <textarea
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full p-3 rounded-xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 min-h-[120px]"
                  placeholder="Share your experience with this product..."
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-ink-50 dark:bg-ink-900/50">
          <AlertCircle className="h-12 w-12 mx-auto mb-3 text-ink-400" />
          <p className="text-ink-500 font-semibold">No reviews yet</p>
          <p className="text-sm text-ink-400 mt-1">Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold">{review.user?.name || 'Anonymous'}</span>
                    {review.verified && (
                      <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  {renderStars(review.rating)}
                </div>
                <span className="text-sm text-ink-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p className="text-ink-700 dark:text-ink-300 mb-4">{review.comment}</p>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleHelpful(review.id)}
                  className="flex items-center gap-2 text-sm text-ink-500 hover:text-brand-600 transition-colors"
                >
                  <ThumbsUp className="h-4 w-4" />
                  Helpful ({review.helpful || 0})
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
