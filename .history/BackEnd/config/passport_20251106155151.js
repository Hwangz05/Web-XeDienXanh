const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/users.model");

passport.use(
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

                // Kiểm tra email tồn tại chưa
                const existingUser = await User.findByEmail(email);

                let user;
                if (!existingUser) {
                    // Tạo mới user
                    const result = await User.create({
                        fullname,
                        email,
                        password: null,
                        google_id: profile.id
                    });
                    
                    // Lấy lại user vừa tạo
                    user = await User.findByEmail(email);
                } else {
                    user = existingUser;
                }

                return done(null, user);
            } catch (err) {
                done(err, null);
            }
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