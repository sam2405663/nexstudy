const mongoose = require('mongoose');

const GradeFeedbackSchema = new mongoose.Schema({
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskSubmission', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    grade: { type: String, required: true },
    feedback: { type: String, required: true },
    gradedAt: { type: Date, default: Date.now }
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

module.exports = mongoose.model('GradeFeedback', GradeFeedbackSchema);