import { MiddlewareConsumer, Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { AuthenticationModule } from '../auth/auth.module';
import { PreAuth } from 'src/common/interfaces/authentication.middleware';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import type { Request } from 'express';
import { randomUUID } from 'crypto';
import { S3service } from 'src/common';
@Module({
  imports: [
    MulterModule.register({
      // ...existing code...
    }),
    AuthenticationModule // <-- add this line
  ],
  controllers: [UserController],
  providers: [UserService, S3service],
  exports: [],
})
export class UserModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(PreAuth)
      .forRoutes(UserController);
  }



}
