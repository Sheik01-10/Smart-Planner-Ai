const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

require("dotenv").config();
const axios = require("axios");

// MongoDB Compass Connection
mongoose.connect(
    "mongodb://127.0.0.1:27017/smartplanner"
)
.then(() => {
    console.log(
        "MongoDB Connected ✅"
    );
})
.catch((err) => {
    console.log(err);
});

// User Schema
const userSchema =
new mongoose.Schema({

    fullname: String,
    email: String,
    password: String

});

const User =
mongoose.model(
    "User",
    userSchema
);

// Signup API
app.post("/signup",
async (req, res) => {

    try {

        const {
            fullname,
            email,
            password
        } = req.body;

        const existingUser =
        await User.findOne({
            email
        });

        if(existingUser){

            return res
            .status(400)
            .json({
                message:
                "Email already exists"
            });
        }

        const newUser =
        new User({
            fullname,
            email,
            password
        });

        await newUser.save();

        res.status(201)
        .json({
            message:
            "Account Created ✅"
        });

    } catch(error){

        console.log(error);

        res.status(500)
        .json({
            message:
            "Server Error"
        });
    }
});

// Login API
app.post("/login",
async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const user =
        await User.findOne({
            email,
            password
        });

        if(user){

            res.status(200)
            .json({
                message:
                "Login Success",

                user
            });

        } else {

            res.status(401)
            .json({
                message:
                "Invalid Email or Password"
            });
        }

    } catch(error){

        console.log(error);

        res.status(500)
        .json({
            message:
            "Server Error"
        });
    }
});

app.post("/generate-plan",
async (req, res) => {

    try {

        const {
            destination,
            mood,
            duration,
            pace,
            budget
        } = req.body;

        const prompt = `
Create a ${duration}-day travel itinerary for ${destination}.

Mood:
${mood}

Pace:
${pace}

Budget:
${budget}

Give:
1. Day wise plan
2. Places to visit
3. Food recommendations
4. Travel tips

Make it clean and attractive.
`;

        const response =
        await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            model:
            "deepseek/deepseek-chat",

            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ]
        },
        {
            headers: {
                Authorization:
                `Bearer ${process.env.OPENROUTER_API_KEY}`,

                "Content-Type":
                "application/json"
            }
        });

        const aiText =
        response.data
        .choices[0]
        .message.content;

        res.json({
            plan: aiText
        });

    } catch(error){

        console.log(
            error.response?.data
            || error.message
        );

        res.status(500)
        .json({
            message:
            "AI generation failed"
        });
    }
});

app.listen(5000, () => {

    console.log(
        "Server running on port 5000"
    );
});