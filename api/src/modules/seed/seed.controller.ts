import { Controller, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../users/user.schema';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSession, WritingSessionDocument } from '../writing-sessions/writing-session.schema';

@Controller('seed')
export class SeedController {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
  ) {}

  @Post('demo')
  async seedDemo() {
    let teacher = await this.userModel.findOne({ email: 'teacher@mesophia.eu' }).exec();
    if (!teacher) {
      const passwordHash = await bcrypt.hash('Mesophia123!', 10);
      teacher = await this.userModel.create({
        role: 'teacher',
        name: 'Dr. Clara Weber',
        email: 'teacher@mesophia.eu',
        passwordHash,
      });
    }

    let classroom = await this.classroomModel.findOne({ joinCode: 'BIO-10A' }).exec();
    if (!classroom) {
      classroom = await this.classroomModel.create({
        teacherId: teacher._id,
        name: 'Biology & Ethics',
        gradeLevel: 'Grade 10A',
        joinCode: 'BIO-10A',
        studentIds: [],
      });
    }

    const pseudonyms = ['Student_01', 'Student_02', 'Student_03', 'Student_04'];
    const studentDocs: UserDocument[] = [];
    for (const p of pseudonyms) {
      let s = await this.userModel.findOne({ pseudonymId: p, classroomId: classroom._id }).exec();
      if (!s) {
        s = await this.userModel.create({
          role: 'student',
          pseudonymId: p,
          classCode: classroom.joinCode,
          teacherId: teacher._id,
          classroomId: classroom._id,
        });
      }
      studentDocs.push(s);
      if (!classroom.studentIds.some((id) => id.toString() === s!._id.toString())) {
        classroom.studentIds.push(s._id as any);
      }
    }
    await classroom.save();

    let assignment1 = await this.assignmentModel
      .findOne({ classroomId: classroom._id, title: 'Ethics of Gene Editing in Medicine' })
      .exec();
    if (!assignment1) {
      assignment1 = await this.assignmentModel.create({
        classroomId: classroom._id,
        teacherId: teacher._id,
        title: 'Ethics of Gene Editing in Medicine',
        instructions:
          'Write a structured argument evaluating whether CRISPR gene editing should be used for non-critical human traits. Include at least one counter-argument.',
        subject: 'Biology Ethics',
        language: 'English',
        targetWordCount: 400,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        rubricCriteria: [
          { name: 'Argument Clarity', weight: 35, description: 'Clear thesis and evidence' },
          { name: 'Structure', weight: 30, description: 'Logical flow and paragraphs' },
          { name: 'Critical Thinking', weight: 20, description: 'Counter-argument evaluation' },
          { name: 'Grammar', weight: 15, description: 'Academic clarity' },
        ],
      });
    }

    let assignment2 = await this.assignmentModel
      .findOne({ classroomId: classroom._id, title: 'Klimaschutz und Verantwortung' })
      .exec();
    if (!assignment2) {
      assignment2 = await this.assignmentModel.create({
        classroomId: classroom._id,
        teacherId: teacher._id,
        title: 'Klimaschutz und Verantwortung',
        instructions:
          'Erörtere die Rolle von Schulen und Jugendlichen im nachhaltigen Klimaschutz. Beziehe mindestens ein Gegenargument ein.',
        subject: 'Deutsch / Ethik',
        language: 'German',
        targetWordCount: 350,
        dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      });
    }

    const sampleStudent = studentDocs[3]; // Student_04
    let session = await this.sessionModel
      .findOne({ assignmentId: assignment1._id, studentId: sampleStudent._id })
      .exec();
    if (!session) {
      const now = Date.now();
      session = await this.sessionModel.create({
        assignmentId: assignment1._id,
        studentId: sampleStudent._id,
        status: 'draft',
        currentText:
          'Gene editing opens remarkable doors for treating inherited diseases. However, applying it to enhance traits like height or intelligence raises deep questions about fairness.\n\nOn the other hand, some argue medical progress should not be slowed by fear.',
        wordCount: 40,
        rawInkData: [],
        revisionHistory: [
          { timestamp: now - 180000, action: 'text_updated', textSnapshot: 'Gene editing opens remarkable doors.', pauseDuration: 0, note: 'Initial thesis drafted' },
          { timestamp: now - 120000, action: 'pause_detected', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases.', pauseDuration: 9200, note: 'Pause while planning counter-argument' },
          { timestamp: now - 90000, action: 'hint_requested', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases.', pauseDuration: 9200, note: 'Socratic hint requested' },
          { timestamp: now - 30000, action: 'text_updated', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases. However, applying it to enhance traits like height or intelligence raises deep questions about fairness.\n\nOn the other hand, some argue medical progress should not be slowed by fear.', pauseDuration: 2400, note: 'Added counter-argument paragraph' },
        ],
      });
    }

    return {
      seeded: true,
      teacherLogin: { email: 'teacher@mesophia.eu', password: 'Mesophia123!' },
      studentLogin: { joinCode: 'BIO-10A', pseudonymId: 'Student_04' },
    };
  }
}
