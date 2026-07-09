// Middleware kiểm tra trạng thái đăng nhập
exports.requireLogin = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    // Nếu chưa đăng nhập, lưu URL hiện tại để redirect về sau khi đăng nhập (nếu cần)
    req.session.returnTo = req.originalUrl;
    req.flash('error', 'Vui lòng đăng nhập để tiếp tục.');
    res.redirect('/');
};

// Middleware kiểm tra quyền Admin
exports.requireAdmin = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    req.flash('error', 'Bạn không có quyền truy cập trang này.');
    res.redirect('/');
};
