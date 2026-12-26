# desk-cat

Kitty cat to keep you company.

A small pixel-art cat for Claude Code. It sits just above the text box and acts out what Claude is doing.

| When Claude is… | The cat… |
| --- | --- |
| running commands or editing files | bats at a keyboard |
| reading or searching files, or reading web pages | puts on glasses and reads a book |
| thinking, writing a reply or using any other tool | chases its tail |
| idle | naps on a cushion, and now and then goes for a stroll or chases a butterfly |

Each running subagent adds a kitten with a ball of yarn. Up to five are drawn, and a number counts the rest.

## Install

At the prompt of a terminal session:

```
/plugin install desk-cat --marketplace InkrootStudio/desk-cat
```

Answer `y` to add the marketplace, then choose a scope.

From a shell:

```
claude plugin install desk-cat --marketplace InkrootStudio/desk-cat
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, then **Add marketplace**. Enter `InkrootStudio/desk-cat`, then choose **Add plugin**.

## Good to know

- The cat doesn't appear in Claude Code in a terminal, which can't draw SVG. It was made for the desktop app's Code tab.
- An idle cat naps for about 20 seconds, then strolls to the far end and back. After another nap a butterfly turns up, and she chases it. In a narrow window she just naps.
- Quick actions stay on show for at least 1.5 seconds, so the cat can lag slightly behind.
- If your system asks for reduced motion, the cat should hold still.
- It looks at the names of the tools Claude uses, whether Claude is working, and which subagents are running. It doesn't look at your files or messages, and it uses no network.
- Made with Claude Code 2.1.358. Older versions may not run it.

## Credits

The cat and kittens are original drawings. The idea was inspired by [busy-clawd](https://github.com/samyin999/busy-clawd); none of its code or art is used here.

## License

[MIT](LICENSE)
