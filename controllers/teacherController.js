const TeacherStudentAssignment = require('../models/TeacherStudentAssignment');
const Task = require('../models/Task');
const TaskSubmission = require('../models/TaskSubmission');
const GradeFeedback = require('../models/GradeFeedback');

// 1. Get Assigned Students
exports.getAssignedStudents = async (req, res) => {
    try {
        const assignments = await TeacherStudentAssignment.find({ teacherId: req.user.id }).populate('studentId', '-password');
        const students = assignments.map(a => a.studentId);
        res.status(200).json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 2. Create Task
exports.createTask = async (req, res) => {
    const { title, description, studentId } = req.body;
    let pdfUrl = "";
    if (req.file) {
        pdfUrl = `/uploads/${req.file.filename}`;
    }
    try {
        const newTask = new Task({
            teacherId: req.user.id,
            studentId,
            title,
            description,
            pdfUrl
        });
        await newTask.save();
        res.status(201).json({ message: "Task generated successfully.", task: newTask });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 3. Get Tasks (Restored function to fix route crash)
exports.getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ teacherId: req.user.id });
        res.status(200).json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 4. Get Submissions (Flattened structure)
exports.getSubmissions = async (req, res) => {
    try {
        const tasks = await Task.find({ teacherId: req.user.id });
        const taskIds = tasks.map(t => t._id);
        const submissions = await TaskSubmission.find({ taskId: { $in: taskIds } })
            .populate('taskId')
            .populate('studentId', 'name email');

        const flatSubmissions = submissions.map(s => ({
            id: s._id.toString(),
            taskId: s.taskId ? s.taskId._id.toString() : "",
            taskTitle: s.taskId ? s.taskId.title : "Untitled Task",
            studentId: s.studentId ? s.studentId._id.toString() : "",
            studentName: s.studentId ? s.studentId.name : "Anonymous Student",
            submissionText: s.submissionText,
            submittedAt: s.submittedAt
        }));

        res.status(200).json(flatSubmissions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 5. Grade Submission
exports.gradeSubmission = async (req, res) => {
    const { submissionId, grade, feedback } = req.body;
    try {
        await GradeFeedback.deleteMany({ submissionId });
        const evaluation = new GradeFeedback({
            submissionId,
            teacherId: req.user.id,
            grade,
            feedback
        });
        await evaluation.save();
        res.status(201).json({ message: "Submission evaluated and graded.", evaluation });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};