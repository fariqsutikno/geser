# Guide for AI coding agents

Geser is a local carousel editor: plain HTML, CSS and JavaScript served by `run.py`.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before changing code. It holds the conventions, the glossary of Indonesian names, and the steps for adding a layout, element type or style. The file map is under "How it works" in [README.md](README.md).

## Commands

```bash
python3 run.py server   # http://localhost:4180
node tests/tes.js             # must print "All tests passed."
```

## Do not

- Add a dependency, build step or framework.
- Use `innerHTML`, or set imported styles as one CSS string.
- Send anything over the network or load outside files. Privacy is a promise in the README.
- Rename or reshape stored data without keeping old `.geser` files and saved designs openable.

## Before you finish

- Run `node tests/tes.js`.
- For visible changes, try them in a Chromium-based browser and export a PNG.
- Name the source and license of any asset you add.
