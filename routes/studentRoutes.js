const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('student'));

// Teacher mapping lookup
router.get('/teacher', studentController.getAssignedTeacher);

// Subjects
router.post('/subjects', studentController.createSubject);
router.get('/subjects', studentController.getSubjects);
router.delete('/subjects/:subjectId', studentController.deleteSubject);

// Study Sessions
router.post('/sessions', studentController.createStudySession);
router.post('/sessions/sync', studentController.syncOfflineStudySessions);
router.get('/sessions', studentController.getStudySessions);
router.delete('/sessions/:sessionId', studentController.deleteStudySession);

// Tasks & Submissions
router.get('/tasks', studentController.getAssignedTasks);
router.post('/submissions', studentController.submitTask);
router.get('/evaluations', studentController.getGradesAndFeedback);

module.exports = router;