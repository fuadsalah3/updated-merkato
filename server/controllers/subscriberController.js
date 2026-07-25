import { supabase, generateUUID } from '../config/supabase.js';

export const subscribe = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    // Check if already subscribed
    const { data: existing } = await supabase
      .from('subscribers')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This email is already subscribed',
      });
    }

    // Create subscriber
    const { error } = await supabase
      .from('subscribers')
      .insert({
        id: generateUUID(),
        email: email.toLowerCase(),
      });

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Subscribed successfully! Check your email for 10% off.',
    });
  } catch (error) {
    console.error('subscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

export const getAllSubscribers = async (req, res) => {
  try {
    const { data: subscribers, error } = await supabase
      .from('subscribers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: subscribers.length,
      data: subscribers,
    });
  } catch (error) {
    console.error('getAllSubscribers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscribers',
    });
  }
};

export const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('subscribers')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(404).json({
        success: false,
        message: 'Subscriber not found',
      });
    }

    res.json({
      success: true,
      message: 'Subscriber removed successfully',
    });
  } catch (error) {
    console.error('deleteSubscriber error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting subscriber',
    });
  }
};

export const getSubscriberStats = async (req, res) => {
  try {
    // Get total count
    const { count: totalSubscribers, error: countError } = await supabase
      .from('subscribers')
      .select('*', { count: 'exact', head: true });

    if (countError) throw countError;

    // Get new subscribers (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { count: newSubscribers, error: newError } = await supabase
      .from('subscribers')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    if (newError) throw newError;

    res.json({
      success: true,
      data: {
        totalSubscribers,
        newSubscribers,
      },
    });
  } catch (error) {
    console.error('getSubscriberStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscriber stats',
    });
  }
};
