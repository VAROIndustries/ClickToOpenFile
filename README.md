# Click to Open File

A Claude Code mod for Windows. When Claude mentions a full file path, such as
`C:\Users\you\.config\app\settings.json`, the path becomes a link. Ctrl+click it and the file opens
in its default app. Folders open in File Explorer.

It works in the terminal, including Claude Code running inside [Herdr](https://herdr.dev).

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install click-to-open-file --marketplace VAROIndustries/ClickToOpenFile
```

Answer `y` to add the marketplace, then choose a scope. From a shell instead:

```
claude plugin install click-to-open-file --marketplace VAROIndustries/ClickToOpenFile
```

Built and tested on Claude Code 2.1.355. Your terminal must support hyperlinks (OSC 8).

## What becomes a link

| Text in Claude's reply | Link? |
|---|---|
| Full path with a drive letter, `\` or `/`, in backticks or plain | Yes |
| Path with a line number, `C:\code\app.txt:12` | Yes, opens the file but not at the line |
| Path with spaces | Only in backticks |
| Relative path, `src/app.ts` | No |
| Path inside a fenced code block, or in tool output | No |
| Network path, `\\server\share` | No |
| Program, script or shortcut | No, see below |

The mod does not check that a file exists before linking it.

## Files it will not link

Windows runs some files when you open them. Claude's replies can repeat text from places you don't
control, so the mod never links those types. The list covers programs and installers (`.exe`,
`.msi`), scripts (`.bat`, `.ps1`, `.js`, `.py`), shortcuts (`.lnk`, `.url`), macro-enabled Office
files and others. The full list is `RUNNABLE` in [`src/linkPaths.ts`](src/linkPaths.ts).

This is a block list, so it can miss a type that runs code on your PC. Look at a path before you
click it, as you would with any link.

## Privacy

The mod only changes how a reply is drawn. Your saved conversation and what Claude reads stay the
same. It makes no network requests, runs no programs and collects nothing.

## Develop

```
claude --plugin-dir .
claude plugin validate .
claude plugin test .
```

## License

MIT, © VARO Industries
