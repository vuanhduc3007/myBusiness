const crypto = require('crypto');
const axios = require('axios');

const config = {
    partnerCode: process.env.MOMO_PARTNER_CODE || 'MOCK_PARTNER',
    accessKey: process.env.MOMO_ACCESS_KEY || 'MOCK_ACCESS',
    secretKey: process.env.MOMO_SECRET_KEY || 'MOCK_SECRET',
    endpoint: process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v2/gateway/api/create',
    returnUrl: process.env.MOMO_RETURNURL || 'http://localhost:3000/payment/momo_return',
    notifyUrl: process.env.MOMO_NOTIFYURL || 'https://duckcute.shop/payment/momo_ipn'
};

exports.createPaymentUrl = async (orderId, amount, orderInfo) => {
    // Với tài khoản Mock, ta không gọi API MoMo thực tế vì sẽ bị từ chối
    // Giả lập redirect tới MoMo Sandbox
    if (config.partnerCode === 'MOCK_PARTNER') {
        const mockUrl = `${config.returnUrl}?orderId=${orderId}&resultCode=0&message=Success&amount=${amount}`;
        return mockUrl; 
    }

    const requestId = orderId + new Date().getTime();
    const rawSignature = `accessKey=${config.accessKey}&amount=${amount}&extraData=&ipnUrl=${config.notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${config.partnerCode}&redirectUrl=${config.returnUrl}&requestId=${requestId}&requestType=captureWallet`;
    
    const signature = crypto.createHmac('sha256', config.secretKey)
        .update(rawSignature)
        .digest('hex');

    const requestBody = {
        partnerCode: config.partnerCode,
        accessKey: config.accessKey,
        requestId: requestId,
        amount: amount,
        orderId: orderId,
        orderInfo: orderInfo,
        redirectUrl: config.returnUrl,
        ipnUrl: config.notifyUrl,
        extraData: '',
        requestType: 'captureWallet',
        signature: signature,
        lang: 'vi'
    };

    try {
        const response = await axios.post(config.endpoint, requestBody);
        if (response.data && response.data.payUrl) {
            return response.data.payUrl;
        } else {
            throw new Error('Không lấy được payUrl từ MoMo');
        }
    } catch (error) {
        console.error('MoMo Create Payment Error:', error.response ? error.response.data : error.message);
        throw error;
    }
};

exports.verifyReturnUrl = (params) => {
    if (config.partnerCode === 'MOCK_PARTNER') {
        return params.resultCode === '0'; // Mock verification
    }

    // Logic verify cho real MoMo
    const { partnerCode, orderId, requestId, amount, orderInfo, orderType, transId, resultCode, message, payType, responseTime, extraData, signature } = params;
    
    const rawSignature = `accessKey=${config.accessKey}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${resultCode}&transId=${transId}`;
    
    const correctSignature = crypto.createHmac('sha256', config.secretKey)
        .update(rawSignature)
        .digest('hex');

    return signature === correctSignature && resultCode === '0';
};
