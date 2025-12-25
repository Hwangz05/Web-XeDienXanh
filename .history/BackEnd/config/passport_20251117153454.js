const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/users.model");
const FacebookStrategy = require("passport-facebook").Strategy;
passport.use(
    // Google 
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails[0].value;
                const fullname = profile.displayName;
                const avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

                console.log('🔍 [Passport] Checking email:', email);

                // ✅ ĐÚNG - Dùng await
                const existingUser = await User.findByEmail(email);

                let user;
                if (!existingUser) {
                    console.log('➕ [Passport] Creating new user');

                    const result = await User.create({
                        fullname,
                        email,
                        password: null,
                        google_id: profile.id,
                        avatar: avatar
                    });

                    user = await User.findByEmail(email);
                } else {
                    console.log('✅ [Passport] User exists');

                    if (!existingUser.avatar && avatar) {
                        await User.updateAvatar(existingUser.id, avatar);
                        existingUser.avatar = avatar;
                    }
                    user = existingUser;
                }

                console.log('👤 [Passport] Final user:', user);
                return done(null, user);

            } catch (err) {
                console.error('❌ [Passport] Error:', err);
                done(err, null);
            }
        }
    ),
    // Facebook

    new FacebookStrategy(
        {
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: process.env.FACEBOOK_CALLBACK_UR,
            profileFields: ["id", "displayName", "photos", "email"],
        },
        async (accessToken, refreshToken, profile, done) => {
            // Tương tác database tại đây nếu cần
            // const user = await User.findOrCreate(profile)
            return done(null, profile);
        }
    )
);

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

module.exports = passport;