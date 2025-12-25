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
                // ✅ THÊM: Lấy avatar từ Google
                const avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

                const existingUser = await User.findByEmail(email);

                let user;
                if (!existingUser) {
                    // ✅ SỬA: Thêm avatar khi tạo user
                    const result = await User.create({
                        fullname,
                        email,
                        password: null,
                        google_id: profile.id,
                        avatar: avatar  // ✅ Lưu avatar
                    });
                    
                    user = await User.findByEmail(email);
                } else {
                    // ✅ THÊM: Cập nhật avatar nếu user đã tồn tại nhưng chưa có avatar
                    if (!existingUser.avatar && avatar) {
                        await User.updateAvatar(existingUser.id, avatar);
                        existingUser.avatar = avatar;
                    }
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