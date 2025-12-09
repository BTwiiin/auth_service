import { Module } from '@nestjs/common';
import { EMAIL_SERVICE } from './email.constants';
import { ConsoleEmailService } from './console-email.service';

@Module({
  providers: [
    {
      provide: EMAIL_SERVICE,
      useClass: ConsoleEmailService, // Use ConsoleEmailService for now, can swap out later
    },
  ],
  exports: [EMAIL_SERVICE],
})
export class EmailModule {}
