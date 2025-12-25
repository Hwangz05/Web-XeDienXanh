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
    )
);

passport.use(
    new FacebookStrategy(
        {
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: process.env.FACEBOOK_CALLBACK_URL,
            profileFields: ["id", "displayName", "photos", "email"]
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value || null;

                // Kiểm tra user trong DB
                let user = await User.findByFacebookId(profile.id);

                if (!user) {
                    // Nếu email tồn tại → kiểm tra email đã có chưa
                    if (email) {
                        const existingEmail = await User.findByEmail(email);

                        if (existingEmail) {
                            // Cập nhật thêm facebook_id vào tài khoản sẵn có
                            await User.updateFacebookId(existingEmail.id, profile.id);
                            user = { ...existingEmail, facebook_id: profile.id };
                        } else {
                            // Tạo user mới
                            const result = await User.create({
                                fullname: profile.displayName,
                                email,
                                password: null,
                                google_id: null,
                                facebook_id: profile.id,
                                avatar: profile.photos?.[0]?.value || null
                            });

                            user = {
                                id: result.insertId,
                                fullname: profile.displayName,
                                email,
                                facebook_id: profile.id,
                                avatar: profile.photos?.[0]?.value || null
                            };
                        }
                    } else {
                        // Facebook không cung cấp email → buộc tạo user không email
                        const result = await User.create({
                            fullname: profile.displayName,
                            email: null,
                            password: null,
                            google_id: null,
                            facebook_id: profile.id,
                            avatar: profile.photos?.[0]?.value || null
                        });

                        user = {
                            id: result.insertId,
                            fullname: profile.displayName,
                            email: null,
                            facebook_id: profile.id,
                            avatar: profile.photos?.[0]?.value || null
                        };
                    }
                }

                return done(null, user);
            } catch (err) {
                console.error('❌ [Facebook Passport] Error:', err);
                return done(err, null);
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