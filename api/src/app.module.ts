import { Module } from '@nestjs/common';
import { Store } from './common/store';
import { CONTROLLERS } from './modules/controllers';

@Module({ controllers: CONTROLLERS, providers: [Store] })
export class AppModule {}
