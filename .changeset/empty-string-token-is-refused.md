---
"loopzero-di": patch
---

Registering a provider with an empty string token throws a `TypeError`, as the validation message already said, instead of accepting a blank token ([#7](https://github.com/getloopscale/loopzero-di/issues/7)).
