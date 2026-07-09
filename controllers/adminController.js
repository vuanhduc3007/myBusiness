const Product = require('../models/productModel');
const Order = require('../models/orderModel');

exports.getDashboard = async (req, res) => {
    try {
        const orders = await Order.getAllOrders();
        const products = await Product.getAll();

        const totalRevenue = orders
            .filter(o => o.payment_status === 'paid' || o.order_status === 'delivered')
            .reduce((sum, o) => sum + o.total_amount, 0);

        const totalOrders = orders.length;
        const totalProducts = products.length;

        res.render('admin/dashboard', {
            title: 'Bảng điều khiển',
            totalRevenue,
            totalOrders,
            totalProducts,
            recentOrders: orders.slice(0, 5) // 5 đơn gần nhất
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Lỗi Dashboard');
    }
};

exports.getProducts = async (req, res) => {
    try {
        const products = await Product.getAll();
        res.render('admin/products', {
            title: 'Quản lý Sản phẩm',
            products
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Lỗi tải danh sách sản phẩm');
    }
};

exports.addProduct = async (req, res) => {
    try {
        const { ProductName, SalesPrice, category_id, description, brand, origin, stock, is_featured } = req.body;
        
        let product_image = 'default.jpg';
        if (req.file) {
            // Lấy URL ảnh từ Cloudinary
            product_image = req.file.path; 
        }

        await Product.addProduct({
            ProductName, 
            SalesPrice: parseInt(SalesPrice) || 0, 
            category_id: parseInt(category_id) || null, 
            description, 
            brand, 
            origin, 
            stock: parseInt(stock) || 0, 
            product_image, 
            is_featured: is_featured === 'on' ? 1 : 0
        });

        req.flash('success', 'Thêm sản phẩm thành công!');
        res.redirect('/admin/products');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Thêm sản phẩm thất bại!');
        res.redirect('/admin/products');
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        await Product.deleteProduct(req.params.id);
        req.flash('success', 'Xoá sản phẩm thành công!');
        res.redirect('/admin/products');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Xoá sản phẩm thất bại!');
        res.redirect('/admin/products');
    }
};

exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.getAllOrders();
        res.render('admin/orders', {
            title: 'Quản lý Đơn hàng',
            orders
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Lỗi tải danh sách đơn hàng');
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        await Order.updateOrderStatus(id, status);
        req.flash('success', 'Cập nhật trạng thái đơn hàng thành công!');
        res.redirect('/admin/orders');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Cập nhật trạng thái thất bại!');
        res.redirect('/admin/orders');
    }
};
