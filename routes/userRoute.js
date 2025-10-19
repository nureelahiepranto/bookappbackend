import express from 'express';
import { handleAdminLogin, handleUserLogin, handleUserRegister } from '../controller/userController.js';

const userRoute = express.Router();

userRoute.post('/register', handleUserRegister)
userRoute.post('/login',handleUserLogin )
userRoute.post('/admin',handleAdminLogin)

export default userRoute;