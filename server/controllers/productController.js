import { supabase, generateUUID } from '../config/supabase.js';

export const getProducts = async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    
    let query = supabase.from('products').select('*');

    // Category filter
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    // Search filter
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`);
    }

    // Sorting
    if (sort === 'price-asc') {
      query = query.order('price', { ascending: true });
    } else if (sort === 'price-desc') {
      query = query.order('price', { ascending: false });
    } else if (sort === 'rating') {
      query = query.order('rating', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data: products, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error('getProducts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching products',
    });
  }
};

export const getProduct = async (req, res) => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('getProduct error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching product',
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, price, originalPrice, category, stock, description, image, colors, badge } = req.body;

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        id: generateUUID(),
        name,
        price,
        original_price: originalPrice,
        category: category || 'Miscellaneous',
        stock: stock ?? 1,
        description: description || '',
        image: image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80',
        colors: colors || ['#a855f7', '#131326'],
        badge: badge || null,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (error) throw error;

    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('product:created', product);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    console.error('createProduct error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating product',
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['name', 'price', 'originalPrice', 'category', 'stock', 'description', 'image', 'colors', 'badge'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'originalPrice') {
          updates.original_price = req.body[field];
        } else {
          updates[field] = req.body[field];
        }
      }
    });

    const { data: product, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('product:updated', product);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    console.error('updateProduct error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating product',
    });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;

    if (stock == null || stock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid stock value is required',
      });
    }

    const { data: product, error } = await supabase
      .from('products')
      .update({ stock })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: product,
    });
  } catch (error) {
    console.error('updateStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating stock',
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('product:deleted', { id: req.params.id });

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('deleteProduct error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting product',
    });
  }
};
