require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');

const app = express();

// Cấu hình view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware xử lý request
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Cấu hình session
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000 // 24 giờ
    }
}));

// Flash messages
app.use(flash());

// Import Cart model để lấy giỏ hàng global
const Cart = require('./models/cartModel');

// Global middleware - truyền thông tin user & cart cho tất cả views
app.use(async (req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');

    if (req.session.user) {
        try {
            const cartItems = await Cart.getCartByUserId(req.session.user.id);
            res.locals.cartItems = cartItems;
            
            // Tính tổng số lượng sản phẩm trong giỏ
            const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
            res.locals.cartCount = cartCount;
            req.session.cartCount = cartCount;
        } catch (err) {
            console.error('Error loading cart:', err);
            res.locals.cartItems = [];
            res.locals.cartCount = 0;
        }
    } else {
        res.locals.cartItems = [];
        res.locals.cartCount = 0;
    }

    next();
});

// Đăng ký routes
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/', productRoutes);
app.use('/auth', authRoutes);
app.use('/cart', cartRoutes);
app.use('/', orderRoutes); // /checkout và /orders
app.use('/payment', paymentRoutes);
app.use('/admin', adminRoutes);

// Xử lý lỗi 404
app.use((req, res) => {
    res.status(404).render('404', { title: 'Không tìm thấy trang' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('500', { title: 'Lỗi server' });
});

// Khởi động server
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`🦆 Duckcute Shop running at http://localhost:${port}`);
});
