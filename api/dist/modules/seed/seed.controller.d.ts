import { Model } from 'mongoose';
import { UserDocument } from '../users/user.schema';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSessionDocument } from '../writing-sessions/writing-session.schema';
export declare class SeedController {
    private userModel;
    private classroomModel;
    private assignmentModel;
    private sessionModel;
    constructor(userModel: Model<UserDocument>, classroomModel: Model<ClassroomDocument>, assignmentModel: Model<AssignmentDocument>, sessionModel: Model<WritingSessionDocument>);
    seedDemo(): Promise<{
        seeded: boolean;
        teacherLogin: {
            email: string;
            password: string;
        };
        studentLogin: {
            joinCode: string;
            pseudonymId: string;
        };
    }>;
}
