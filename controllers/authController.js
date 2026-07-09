const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // Validate đầu vào
        if (!username || !email || !password || !confirmPassword) {
            req.flash('error', 'Vui lòng điền đầy đủ thông tin');
            return res.redirect(req.get('Referrer') || '/');
        }

        if (password !== confirmPassword) {
            req.flash('error', 'Mật khẩu xác nhận không khớp');
            return res.redirect(req.get('Referrer') || '/');
        }

        if (password.length < 6) {
            req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Kiểm tra username đã tồn tại chưa
        const existingUser = await User.findByUsername(username);
        if (existingUser) {
            req.flash('error', 'Tên đăng nhập đã tồn tại');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Kiểm tra email đã tồn tại chưa
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            req.flash('error', 'Email đã được sử dụng');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Hash mật khẩu và tạo user
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const newUserId = await User.create({
            username,
            email,
            password_hash,
            full_name: username // Mặc định lấy username làm full_name
        });

        req.flash('success', 'Đăng ký thành công! Vui lòng đăng nhập.');
        res.redirect(req.get('Referrer') || '/');

    } catch (error) {
        console.error('Lỗi đăng ký:', error);
        req.flash('error', 'Đã xảy ra lỗi, vui lòng thử lại sau.');
        res.redirect(req.get('Referrer') || '/');
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            req.flash('error', 'Vui lòng nhập tên đăng nhập và mật khẩu');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Tìm user
        const user = await User.findByUsername(username);
        if (!user) {
            req.flash('error', 'Tên đăng nhập không tồn tại');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Kiểm tra password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            req.flash('error', 'Mật khẩu không chính xác');
            return res.redirect(req.get('Referrer') || '/');
        }

        // Lưu thông tin vào session
        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            full_name: user.full_name,
            role: user.role
        };

        req.flash('success', `Chào mừng ${user.full_name || user.username} đã quay lại!`);
        
        if (user.role === 'admin') {
            return res.redirect('/admin');
        }
        res.redirect(req.get('Referrer') || '/');

    } catch (error) {
        console.error('Lỗi đăng nhập:', error);
        req.flash('error', 'Đã xảy ra lỗi, vui lòng thử lại sau.');
        res.redirect(req.get('Referrer') || '/');
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Lỗi khi đăng xuất:', err);
        }
        res.redirect('/');
    });
};
