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
                const [rows] = await User.findByEmail(email);

                let user;
                if (rows.length === 0) {
                    // tạo mới
                    await User.create(fullname, email, null, null);
                    const [newUser] = await User.findByEmail(email);
                    user = newUser[0];
                } else {
                    user = rows[0];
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
