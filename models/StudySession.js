const mongoose = require('mongoose');

const StudySessionSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    durationSeconds: { type: Number, required: true },
    startTime: { type: Date, required: true }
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

module.exports = mongoose.model('StudySession', StudySessionSchema);