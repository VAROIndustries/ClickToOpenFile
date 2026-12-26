import { expect, test } from 'claude-code/testing'
import { linkPaths } from '../src/linkPaths'

const linked: [string, string, string][] = [
  ['backticks', 'In `C:\\Users\\me\\settings.json`, edit', 'In [`C:\\Users\\me\\settings.json`](file:///C:/Users/me/settings.json), edit'],
  ['forward slashes', '`C:/a/b.json`', '[`C:/a/b.json`](file:///C:/a/b.json)'],
  ['spaces and parens', '`C:\\My Files (x86)\\a#1%.md`', '[`C:\\My Files (x86)\\a#1%.md`](file:///C:/My%20Files%20%28x86%29/a%231%25.md)'],
  ['non-ASCII', '`C:\\é.txt`', '[`C:\\é.txt`](file:///C:/%C3%A9.txt)'],
  ['line suffix', '`C:\\a.ts:12:3`', '[`C:\\a.ts:12:3`](file:///C:/a.ts)'],
  ['bare, end of sentence', 'See C:\\a\\_b.json.', 'See [C:\\\\a\\\\\\_b.json](file:///C:/a/_b.json).'],
  ['bare in parens', '(C:/a/b.json)', '([C:/a/b.json](file:///C:/a/b.json))'],
  ['bold', '**C:/a.json**', '**[C:/a.json](file:///C:/a.json)**'],
  ['folder', '`C:\\Projects`', '[`C:\\Projects`](file:///C:/Projects)'],
  ['two on a line', '`C:/a.md` or `D:/b.md`', '[`C:/a.md`](file:///C:/a.md) or [`D:/b.md`](file:///D:/b.md)'],
  ['after a fence', '```\nC:/a.md\n```\nC:/b.md', '```\nC:/a.md\n```\n[C:/b.md](file:///C:/b.md)'],
]
for (const [name, input, output] of linked) {
  test(`links: ${name}`, () => {
    expect(linkPaths(input)).toBe(output)
    expect(linkPaths(output)).toBe(output)
  })
}

const plain: [string, string][] = [
  ['program', '`C:\\a\\setup.exe`'],
  ['program in capitals', '`C:\\a\\SETUP.EXE`'],
  ['program with a trailing dot', '`C:\\a\\setup.exe.`'],
  ['program with a line suffix', '`C:\\a\\run.ps1:4`'],
  ['bare script', 'run C:\\a\\go.bat now'],
  ['shortcut', '`C:\\a\\x.lnk`'],
  ['network path', '`\\\\server\\share\\a.json`'],
  ['device path', '`\\\\?\\C:\\a.json`'],
  ['alternate stream', '`C:\\a.txt:evil`'],
  ['placeholder', '`C:\\Users\\...\\a.json`'],
  ['relative path', '`src/app.ts`'],
  ['command', '`cat C:/a.json`'],
  ['URL', 'https://example.com/C:/a.json'],
  ['file URL', 'file:///C:/a.json'],
  ['markdown link', '[C:/a.json](https://example.com)'],
  ['fence', '```json\n"C:/a.json"\n```'],
  ['open fence', '~~~\nC:/a.json'],
  ['fence in a list', '- ```\n  C:/a.json\n  ```'],
  ['bare path cut at a space', 'C:\\Program Files\\x\\a.json'],
  ['drive alone', 'C:\\ is full'],
]
for (const [name, input] of plain) {
  test(`leaves plain: ${name}`, () => expect(linkPaths(input)).toBe(input))
}
