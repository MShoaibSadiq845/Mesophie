import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as path from 'path';
import appConfig from './config/app.config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { ClassroomsModule } from './modules/classrooms/classrooms.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { WritingSessionsModule } from './modules/writing-sessions/writing-sessions.module';
import { AiTutorModule } from './modules/ai-tutor/ai-tutor.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { GdprModule } from './modules/gdpr/gdpr.module';
import { SeedModule } from './modules/seed/seed.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      envFilePath: [
        path.resolve(process.cwd(), '.env'),
        path.resolve(process.cwd(), '../../.env'),
      ],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('mongodbUri'),
      }),
    }),
    UsersModule,
    AuthModule,
    ClassroomsModule,
    AssignmentsModule,
    WritingSessionsModule,
    AiTutorModule,
    AnalyticsModule,
    GdprModule,
    SeedModule,
    AdminModule,
  ],
})
export class AppModule {}
