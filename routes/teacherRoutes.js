const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(verifyToken, authorizeRoles('teacher'));

router.get('/students', teacherController.getAssignedStudents);
router.post('/tasks', upload.single('pdf'), teacherController.createTask);
router.get('/tasks', teacherController.getTasks);
router.get('/submissions', teacherController.getSubmissions);
router.post('/grade', teacherController.gradeSubmission);

module.exports = router;