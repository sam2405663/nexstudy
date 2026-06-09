const Subject = require('../models/Subject');
const StudySession = require('../models/StudySession');
const TeacherStudentAssignment = require('../models/TeacherStudentAssignment');
const Task = require('../models/Task');
const TaskSubmission = require('../models/TaskSubmission');
const GradeFeedback = require('../models/GradeFeedback');

// Fetch student's assigned teacher details
exports.getAssignedTeacher = async (req, res) => {
    try {
        const assignment = await TeacherStudentAssignment.findOne({ studentId: req.user.id })
            .populate('teacherId', 'name email');
        if (assignment && assignment.teacherId) {
            res.status(200).json(assignment.teacherId);
        } else {
            res.status(404).json({ message: "No assigned teacher found." });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createSubject = async (req, res) => {
    const { name, description } = req.body;
    try {
        const subject = new Subject({ studentId: req.user.id, name, description });
        await subject.save();
        res.status(201).json(subject);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({ studentId: req.user.id });
        res.status(200).json(subjects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteSubject = async (req, res) => {
    try {
        await Subject.findOneAndDelete({ _id: req.params.subjectId, studentId: req.user.id });
        res.status(200).json({ message: "Subject deleted successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Study Session Management
exports.createStudySession = async (req, res) => {
    const { subjectId, durationSeconds, startTime } = req.body;
    try {
        const session = new StudySession({
            studentId: req.user.id,
            subjectId,
            durationSeconds,
            startTime
        });
        await session.save();
        res.status(201).json(session);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.syncOfflineStudySessions = async (req, res) => {
    const { sessions } = req.body;
    try {
        const formattedSessions = sessions.map(s => ({
            studentId: req.user.id,
            subjectId: s.subjectId,
            durationSeconds: s.durationSeconds,
            startTime: s.startTime
        }));
        const inserted = await StudySession.insertMany(formattedSessions);
        res.status(201).json({ message: "Offline study sessions synchronized successfully.", count: inserted.length });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getStudySessions = async (req, res) => {
    try {
        const sessions = await StudySession.find({ studentId: req.user.id }).populate('subjectId');
        res.status(200).json(sessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteStudySession = async (req, res) => {
    try {
        await StudySession.findOneAndDelete({ _id: req.params.sessionId, studentId: req.user.id });
        res.status(200).json({ message: "Study session deleted successfully." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Coursework Task Access
exports.getAssignedTasks = async (req, res) => {
    try {
        // Find tasks assigned to this student (without populate to avoid JSON nested objects)
        const tasks = await Task.find({ studentId: req.user.id });
        res.status(200).json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.submitTask = async (req, res) => {
    const { taskId, submissionText } = req.body;
    try {
        // Enforce submission limit: check if student already submitted work for this task
        const existingSubmission = await TaskSubmission.findOne({ 
            taskId, 
            studentId: req.user.id 
        });

        if (existingSubmission) {
            return res.status(400).json({ 
                message: "You have already submitted an answer for this task." 
            });
        }

        const submission = new TaskSubmission({
            taskId,
            studentId: req.user.id,
            submissionText
        });
        await submission.save();
        res.status(201).json({ message: "Assignment submitted successfully.", submission });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getGradesAndFeedback = async (req, res) => {
    try {
        const submissions = await TaskSubmission.find({ studentId: req.user.id });
        const submissionIds = submissions.map(s => s._id);
        const evaluations = await GradeFeedback.find({ submissionId: { $in: submissionIds } })
            .populate({
                path: 'submissionId',
                populate: { path: 'taskId' }
            });

        // Flatten the nesting to make the payload fully compatible with the Android models
        const flatEvaluations = evaluations.map(e => ({
            id: e._id.toString(),
            submissionId: e.submissionId ? e.submissionId._id.toString() : "",
            grade: e.grade,
            feedback: e.feedback,
            taskTitle: (e.submissionId && e.submissionId.taskId) ? e.submissionId.taskId.title : "Untitled Task"
        }));

        res.status(200).json(flatEvaluations);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};