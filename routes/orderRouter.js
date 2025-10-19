import express from 'express';
import adminAuth from '../middleware/adminAuth.js';
import { allOrders, placeOrder, placeOrderStripe, UpdateStatus, userOrders, verifyStripe } from '../controller/orderController.js';
import authUser from '../middleware/auth.js';

const orderRouter = express.Router();

// for admin 
orderRouter.post('/list', adminAuth, allOrders)
orderRouter.post('/status', adminAuth, UpdateStatus)

// for Payment 
orderRouter.post('/place', authUser, placeOrder)
orderRouter.post('/stripe', authUser, placeOrderStripe)

// verify payment 
orderRouter.post('/veriftStripe',authUser, verifyStripe)

// for user 
orderRouter.post('/userorders', authUser, userOrders)

export default orderRouter;