# Minimaschine Web Version

This directory contains the original browser-based Minimaschine application by
Albert Wiedemann. The saved files come from the
[original web version](https://schule.awiedemann.de/Minimaschine/):
`index.html` is the original HTML entry point, and the JavaScript in `inc/`
contains the application implementation.

The web version has no server-side dependencies. After opening `index.html`,
its HTML, JavaScript, and styles are served by the local file system and can
run without an Internet connection.

## Open the application

On Linux:

```sh
xdg-open index.html
```

Alternatively, open `index.html` directly in a web browser. You can also serve
this directory with any static web server.

CodeMirror is distributed under the
[MIT License](inc/CODEMIRROR-LICENSE).
