const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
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

module.exports = mongoose.model('AuditLog', AuditLogSchema);