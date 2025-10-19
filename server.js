import express from 'express';
import cors from 'cors';
import "dotenv/config.js"
import connectDB from './config/db.js';
import connectCloudinary from './config/cloudinary.js';
import userRoute from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRouter.js';
import orderRouter from './routes/orderRouter.js';

// App configration  
const app = express();
const port = process.env.PORT || 4000

// middlewares  
app.use(express.json());
app.use(cors()); 
connectDB();
connectCloudinary();

// API endPoints 
app.use('/api/user', userRoute);
app.use('/api/product',productRouter);
app.use('/api/cart',cartRouter);
app.use('/api/order', orderRouter)


app.get('/',(req,res)=>{
    res.send("API Successfully Connected") 
})

app.listen(port, () => {
  console.log(`Server is running on Port ${port}`)
})