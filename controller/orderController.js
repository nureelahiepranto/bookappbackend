import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from 'stripe'

// Global variables for payment 
const currency = 'pkr';
const deleveryCharge = 10;

// Stripe payment getway
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)



// place order using cash on delevery 
const placeOrder = async (req, res) => {
    try {
        const {userId, items, amount, address} = req.body

        const orderData = {
            userId,
            items,
            amount,
            address,
            paymentMethod: "COD",
            payment:false,
            date: Date.now(),
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await userModel.findByIdAndUpdate(userId, {cartData:{}})

        res.json({success:true, message:"Order Placed Successfully"})
    } catch (error) {
        console.log(error);
        res.json({success: false, message:error.message})
    }
}

// // place order using Stripe payment method
// const placeOrderStripe = async (req, res) => {
//     try {
//         const {userId, items, amount, address} = req.body
//         const {origin} = req.heders

//         const orderData = {
//             userId,
//             items,
//             amount,
//             address,
//             paymentMethod: "Stripe",
//             payment:false,
//             date: Date.now(),
//         }

//         const newOrder = new orderModel(orderData)
//         await newOrder.save()

//         const line_items = items.map((item) => ({
//             price_date:{
//                 currency:currency,
//                 product_data:{
//                     name:item.name
//                 },
//                 unit_amount: item.price * 100 * 277 // converting into pkr
//             },
//             quantity: item.quantity
//         }))
//         line_items.push({
//             price_date:{
//                 currency:currency,
//                 product_data:{
//                     name:'Delevery Charge'
//                 },
//                 unit_amount: deleveryCharge * 100 * 277 // converting into pkr
//             },
//             quantity: 1
//         })

//         const session = await stripe.checkout.sessions.create({
//             success_url:`${origin}/verify?success=true&orderId=${newOrder._id}`,
//             cancel_url:`${origin}/verify?success=false&orderId=${newOrder._id}`,
//             line_items,
//             mode:'payment'
//     })
//     res.json({success:true,session_url:session.url})
//     } catch (error) {
//         console.log(error);
//         res.json({success: false, message:error.message})
//     }
// }

const placeOrderStripe = async (req, res) => {
    try {
        // Destructure necessary fields from req.body and req.headers
        const { userId, items, amount, address } = req.body;
        const { origin } = req.headers; // Fixed typo here

        if (!userId || !items || !amount || !address) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const currency = "PKR"; // Define your currency
        const deliveryCharge = 200; // Define your delivery charge

        const orderData = {
            userId,
            items,
            amount,
            address,
            paymentMethod: "Stripe",
            payment: false,
            date: Date.now(),
        };

        const newOrder = new orderModel(orderData);
        await newOrder.save();

        const line_items = items.map((item) => ({
            price_data: { // Fixed typo here
                currency: currency,
                product_data: {
                    name: item.name,
                },
                unit_amount: item.price * 100 * 277, // Convert to PKR
            },
            quantity: item.quantity,
        }));

        // Add delivery charge as a separate line item
        line_items.push({
            price_data: {
                currency: currency,
                product_data: {
                    name: 'Delivery Charge',
                },
                unit_amount: deliveryCharge * 100 * 277, // Convert to PKR
            },
            quantity: 1,
        });

        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
            line_items,
            mode: 'payment',
        });

        res.json({ success: true, session_url: session.url });
    } catch (error) {
        console.error('Error placing order:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


// Verify Stripe payment method
const verifyStripe = async (req, res) => {
    const {orderId, success, userId} = req.body
    
    try {
        if (success === "true") {
            await orderModel.findByIdAndUpdate(orderId, {payment:true})
            await userModel.findByIdAndUpdate(userId, {cartData:{}})
            res.json({ success: true,})
        }else{
            await orderModel.findByIdAndDelete(orderId)
            res.json({success:false})
        }
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

// All orders data for admin panel 
const allOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({})
        res.json({success:true, orders})   
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

// All orders data for frontend 
const userOrders = async (req, res) => {
    try {
        const {userId} = req.body
        const orders = await orderModel.find({userId})
        res.json({success: true, orders})
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

// Updating oder sataus for admin panel
const UpdateStatus = async (req, res) => {
    try {
        const {orderId, status} = req.body
        await orderModel.findByIdAndUpdate(orderId,{status})
        res.json({success:true, message:"Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
    }
}

export {placeOrder, placeOrderStripe, allOrders, userOrders, verifyStripe, UpdateStatus}