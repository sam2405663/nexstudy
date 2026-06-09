const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('admin'));

router.post('/users', adminController.createUser);
router.delete('/users/:userId', adminController.terminateUser);
router.post('/assignments', adminController.assignTeacherToStudent);
router.get('/users', adminController.getUsersByRole);

module.exports = router;