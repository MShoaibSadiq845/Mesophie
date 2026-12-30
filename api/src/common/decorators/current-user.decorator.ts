import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthUser {
  userId: string;
  role: 'admin' | 'teacher' | 'student';
  email?: string;
  name?: string;
  pseudonymId?: string;
  teacherId?: string;
  classroomId?: string;
  classCode?: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
