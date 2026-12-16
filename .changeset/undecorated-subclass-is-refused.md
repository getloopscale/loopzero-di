---
"loopzero-di": patch
---

Registering a subclass of an `@Injectable()` class throws `MissingInjectableError` unless the subclass carries `@Injectable()` itself. It used to register and then fail at resolve time with advice about `emitDecoratorMetadata` ([#11](https://github.com/getloopscale/loopzero-di/issues/11)).
