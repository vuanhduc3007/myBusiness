const Product = require('../models/productModel');
const Category = require('../models/categoryModel');

// Trang chủ
exports.getIndex = async (req, res) => {
    try {
        const categories = await Category.getAll();
        const featuredProducts = await Product.getFeatured(10);
        
        res.render('index', { 
            title: 'Trang chủ',
            categories,
            featuredProducts
        });
    } catch (err) {
        console.error('Error loading homepage:', err);
        res.render('index', { 
            title: 'Trang chủ',
            categories: [],
            featuredProducts: []
        });
    }
};

// Trang sản phẩm (với filter, sort, search, pagination)
exports.getProducts = async (req, res) => {
    try {
        const { category, sort, search, page } = req.query;
        const currentPage = parseInt(page) || 1;

        const categories = await Category.getAll();
        const result = await Product.getFiltered({
            category: category || null,
            sort: sort || 'popular',
            search: search || null,
            page: currentPage,
            limit: 20
        });

        res.render('products', {
            title: 'Sản phẩm',
            products: result.products,
            categories,
            currentPage: result.currentPage,
            totalPages: result.totalPages,
            total: result.total,
            currentCategory: category || null,
            currentSort: sort || 'popular',
            currentSearch: search || null
        });
    } catch (err) {
        console.error('Error loading products:', err);
        res.render('products', {
            title: 'Sản phẩm',
            products: [],
            categories: [],
            currentPage: 1,
            totalPages: 1,
            total: 0,
            currentCategory: null,
            currentSort: 'popular',
            currentSearch: null
        });
    }
};

// Chi tiết sản phẩm
exports.getProductDetail = async (req, res) => {
    try {
        const product = await Product.getById(req.params.id);
        if (!product) {
            return res.status(404).render('404', { title: 'Sản phẩm không tồn tại' });
        }

        const relatedProducts = await Product.getRelated(product.category_id, product.id, 5);
        const categories = await Category.getAll();

        res.render('product-detail', {
            title: product.ProductName,
            product,
            relatedProducts,
            categories
        });
    } catch (err) {
        console.error('Error loading product detail:', err);
        res.status(500).render('500', { title: 'Lỗi server' });
    }
};

// API: Tìm kiếm sản phẩm (AJAX)
exports.searchProducts = async (req, res) => {
    try {
        const keyword = req.query.q || '';
        if (keyword.length < 2) {
            return res.json([]);
        }
        const products = await Product.search(keyword, 10);
        res.json(products);
    } catch (err) {
        console.error('Search error:', err);
        res.status(500).json({ error: 'Lỗi tìm kiếm' });
    }
};
