# night-shift-target

A small Node.js toolkit with deliberately old, vulnerable dependencies
(lodash, minimist, semver, ws, express). It is the repository the
[Night Watch](https://github.com/VDP-29-hacher/night-watch) agents look after
overnight: they update one dependency at a time and open a pull request only
when the tests and the SonarQube quality gate pass.

Do not use these versions in a real project.

```bash
npm install
npm test
```
