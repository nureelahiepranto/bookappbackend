import userModel from "../models/userModel.js"
import validator from "validator"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

// Function for crating a token 
const createToken = (id) => {
    return jwt.sign({id},process.env.JWT_SECRET)
}



// Controller function to handle user Login 
const handleUserLogin = async (req, res) => {
    try {
        const {email, password} = req.body
        const user = await userModel.findOne({email})
        if (!user) {
            return res.json({success: false, message:"User doe's not exist"})
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (isMatch) {
            const token = createToken(user._id)
            res.json({success: true, token})
        }else{
            res.json({success: false, message:"Invalid credentials"})
        }
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message});
        
    }
}

// Controller function to handle user Register 
const handleUserRegister = async (req, res) => {
    try {
        const {name, email, password} = req.body
        
        // check if user already registered or not registered
        const exists = await userModel.findOne({email})
        if (exists) {
            return res.json({success:false, message: "User already registered"})
        }
        // checking email format and password strength 
        if (!validator.isEmail(email)) {
            return res.json({success:false, message: "Please enter a valid email address"})
        }
        if (password.length < 8) {
            return res.json({success:false, message: "Please enter strong password with at least 8 characters"})
        }
        // hashing user password with bcrypt 
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        // create a new user using hashed password 
        const newUser = new userModel({
            name,
            email,
            password:hashedPassword,
        })
        const user = await newUser.save()
        const token = createToken(user._id)
        res.json({success: true, token})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}

// Controller function to handle user Admin Login 
const handleAdminLogin = async (req, res) => {
    try {
        const {email, password} = req.body
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign(email + password, process.env.JWT_SECRET)
            res.json({success: true, token})
        }else {
            res.json({success: false, message: "Invalid credentials"})
        }
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}


export {handleUserLogin, handleUserRegister, handleAdminLogin}