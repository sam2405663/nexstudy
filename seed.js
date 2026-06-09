const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Role = require('./models/Role');

dotenv.config();

const seedSystem = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Database connected for seeding data...");

        // Clear existing roles and seed accounts
        await Role.deleteMany({});
        await User.deleteMany({ email: 'admin@nexstudy.com' });

        // Initialize Roles
        const roles = [
            { name: 'admin', permissions: ['manage_users', 'assign_teachers'] },
            { name: 'teacher', permissions: ['create_tasks', 'grade_submissions'] },
            { name: 'student', permissions: ['manage_subjects', 'study_timer', 'submit_work'] }
        ];
        await Role.insertMany(roles);
        console.log("Roles initialized successfully.");

        // Initialize Default Admin Account
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const adminUser = new User({
            name: "Default Admin",
            email: "admin@nexstudy.com",
            password: hashedPassword,
            role: "admin"
        });
        await adminUser.save();
        console.log("System Admin profile seeded successfully: admin@nexstudy.com / admin123");

        process.exit(0);
    } catch (err) {
        console.error("Error during seeding operation:", err);
        process.exit(1);
    }
};

seedSystem();