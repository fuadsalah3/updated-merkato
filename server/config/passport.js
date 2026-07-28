import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { supabase, generateUUID } from '../config/supabase.js';

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback';

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('google_id', profile.id)
            .single();

          if (existingUser) {
            return done(null, existingUser);
          }

          const { data: emailUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', profile.emails[0].value)
            .single();

          if (emailUser) {
            const { data: updated, error } = await supabase
              .from('users')
              .update({
                google_id: profile.id,
                provider: 'google',
                avatar: profile.photos[0]?.value || emailUser.avatar,
              })
              .eq('id', emailUser.id)
              .select('*')
              .single();

            if (error) throw error;
            return done(null, updated);
          }

          const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert({
              id: generateUUID(),
              google_id: profile.id,
              name: profile.displayName,
              email: profile.emails[0].value,
              avatar: profile.photos[0]?.value,
              provider: 'google',
              role: 'customer',
            })
            .select('*')
            .single();

          if (createError) throw createError;
          return done(null, newUser);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
}

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

export default passport;
