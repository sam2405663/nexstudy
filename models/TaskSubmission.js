const mongoose = require('mongoose');

const TaskSubmissionSchema = new mongoose.Schema({
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    submissionText: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now }
}, {
    toJSON: {
        virtuals: true,
        transform: (doc, ret) => {
            if (ret._id) {
                ret.id = ret._id.toString();
            }
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('TaskSubmission', TaskSubmissionSchema);