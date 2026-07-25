import { supabase, generateUUID } from '../config/supabase.js';

// Create review
export const createReview = async (req, res) => {
  try {
    console.log('=== CREATE REVIEW START ===');
    console.log('Request body:', req.body);
    console.log('User:', req.user);
    
    const { productId, rating, comment, images } = req.body;

    if (!productId || !rating || !comment) {
      console.log('Missing required fields:', { productId: !!productId, rating: !!rating, comment: !!comment });
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: productId, rating, and comment are required',
      });
    }

    // Check if product exists
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      console.log('Product not found:', productId);
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if user already reviewed this product
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('product_id', productId)
      .eq('user_id', req.user.id)
      .single();

    if (existingReview) {
      console.log('User already reviewed this product');
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    // Check if user purchased this product
    const { data: hasPurchased } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', req.user.id)
      .contains('order_items.product_id', productId)
      .eq('payment_status', 'paid')
      .single();

    const { data: review, error: reviewError } = await supabase
      .from('reviews')
      .insert({
        id: generateUUID(),
        product_id: productId,
        user_id: req.user.id,
        rating,
        comment,
        images: images || [],
        verified: !!hasPurchased,
      })
      .select(`
        *,
        user:users(name, email, avatar)
      `)
      .single();

    if (reviewError) throw reviewError;

    // The trigger will automatically update product rating

    console.log('✓ Review created successfully:', review.id);

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review,
    });
  } catch (error) {
    console.error('=== CREATE REVIEW ERROR ===');
    console.error('createReview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating review',
    });
  }
};

// Get reviews for a product
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { sort = '-created_at', limit = 20, page = 1 } = req.query;

    const sortOrder = sort.startsWith('-');
    const sortField = sort.replace('-', '');

    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    const { data: reviews, error, count } = await supabase
      .from('reviews')
      .select(`
        *,
        user:users(name, email, avatar)
      `, { count: 'exact' })
      .eq('product_id', productId)
      .order(sortField, { ascending: !sortOrder })
      .range(from, to);

    if (error) throw error;

    // Get rating breakdown using the stored procedure
    const { data: ratingBreakdown } = await supabase
      .rpc('get_rating_breakdown', { p_product_id: productId });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / parseInt(limit)),
      },
      ratingBreakdown: ratingBreakdown || [],
    });
  } catch (error) {
    console.error('getProductReviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching reviews',
    });
  }
};

// Update review
export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment, images } = req.body;

    const updates = {};
    if (rating) updates.rating = rating;
    if (comment) updates.comment = comment;
    if (images) updates.images = images;

    const { data: review, error } = await supabase
      .from('reviews')
      .update(updates)
      .eq('id', reviewId)
      .eq('user_id', req.user.id)
      .select(`
        *,
        user:users(name, email, avatar)
      `)
      .single();

    if (error || !review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or unauthorized',
      });
    }

    // The trigger will automatically update product rating

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: review,
    });
  } catch (error) {
    console.error('updateReview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating review',
    });
  }
};

// Delete review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or unauthorized',
      });
    }

    // The trigger will automatically update product rating

    res.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('deleteReview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting review',
    });
  }
};

// Mark review as helpful
export const markHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const { data: review, error } = await supabase
      .rpc('increment_helpful', { p_review_id: reviewId });

    if (error || !review || review.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    res.json({
      success: true,
      data: review[0],
    });
  } catch (error) {
    console.error('markHelpful error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
