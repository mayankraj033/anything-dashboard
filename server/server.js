const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Task = require("./models/Task");

const app = express();

app.use(cors());
app.use(express.json());


// ================= MongoDB =================

mongoose
  .connect("mongodb://127.0.0.1:27017/dashboardDB")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log(err));


// ================= Signup =================

app.post("/signup", async (req, res) => {
  try {
    console.log("Signup API HIT");
    console.log(req.body);

    const { email, password } = req.body;

    // Validation
    if (!email || email.trim() === "" || !password || password.trim() === "") {
      return res.status(400).json({
        message: "All fields required ❌",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered ❌",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    await User.create({
      email,
      password: hashedPassword,
    });

    res.json({
      message: "User registered successfully ✅",
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Signup error ❌",
    });
  }
});


// ================= Login =================

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        message: "User not found ❌",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({
        message: "Invalid password ❌",
      });
    }

    res.json({
      message: "Login successful ✅",
      token: "demo_token_123",
    });

  } catch (error) {
    console.log(error);
    res.json({ message: "Login error ❌" });
  }
});


// ================= Tasks CRUD =================

// Create
app.post("/tasks", async (req, res) => {
  const task = await Task.create({
    title: req.body.title,
    completed: false,
  });

  res.json(task);
});

// Read
app.get("/tasks", async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// Update status
app.put("/tasks/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);

  task.completed = !task.completed;
  await task.save();

  res.json(task);
});

// Delete
app.delete("/tasks/:id", async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


// ================= Server =================

app.listen(3001, () => {
  console.log("Server running on port 3001");
});
