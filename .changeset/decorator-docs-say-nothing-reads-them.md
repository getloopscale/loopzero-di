---
"loopzero-di-agent": patch
---

The JSDoc of the deprecated decorators no longer says that a runtime in `loopzero-sdk` acts on their metadata, or that the container builds a squad from `@Squad`. Nothing reads that metadata. `@Subscription` now points to `subscribe` from `loopzero-sdk/subscription`, which a caller has to call to receive events, and `@Workflow` names `buildWorkflow` as what reads it ([#13](https://github.com/getloopscale/loopzero-di/issues/13)).
