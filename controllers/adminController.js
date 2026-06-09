const User = require('../models/User');
const TeacherStudentAssignment = require('../models/TeacherStudentAssignment');
const AuditLog = require('../models/AuditLog');
const bcrypt = require('bcryptjs');

exports.createUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email is already in use." });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, role });
        await newUser.save();

        await new AuditLog({ actorId: req.user.id, action: `Created user ${email} with role ${role}` }).save();
        res.status(201).json({ message: "Account provisioned successfully.", userId: newUser._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.terminateUser = async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User.findByIdAndDelete(userId);
        if (!user) return res.status(404).json({ message: "User profile not found." });

        await TeacherStudentAssignment.deleteMany({ $or: [{ teacherId: userId }, { studentId: userId }] });
        await new AuditLog({ actorId: req.user.id, action: `Terminated user ${user.email}` }).save();
        res.status(200).json({ message: "User and associated mappings purged successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.assignTeacherToStudent = async (req, res) => {
    const { teacherId, studentId } = req.body;
    try {
        const existing = await TeacherStudentAssignment.findOne({ teacherId, studentId });
        if (existing) return res.status(400).json({ message: "Mapping assignment already exists." });

        const newAssignment = new TeacherStudentAssignment({ teacherId, studentId });
        await newAssignment.save();

        await new AuditLog({ actorId: req.user.id, action: `Assigned teacher ${teacherId} to student ${studentId}` }).save();
        res.status(201).json({ message: "Teacher assigned to student successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUsersByRole = async (req, res) => {
    try {
        const users = await User.find({ role: req.query.role }).select('-password');
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};