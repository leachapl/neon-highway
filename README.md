# Neon Highway

A small browser-based 3D arcade driving prototype built with Three.js and Vite.

## Run locally on Windows

This project includes a portable Node.js LTS runtime in `tools/node`; it does not
change the system-wide Node.js installation. Open PowerShell in this project
folder and run:

```powershell
$env:Path = (Resolve-Path .\tools\node).Path + ';' + $env:Path
.\tools\node\npm.cmd install
.\tools\node\npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

With the same PowerShell window open, run `.\tools\node\npm.cmd run build` to
create a production build, or `.\tools\node\npm.cmd run preview` to preview it.

The bundled runtime is ignored by Git. To run the project on another computer,
install [Node.js](https://nodejs.org/) there or provide a local Node.js runtime.

## Controls

- **← / →** or **A / D**: steer
- **Space**: pause or resume
- **Enter** or **Start Engine**: start the drive

The car accelerates automatically. The road and city buildings are made from
basic geometry; this prototype does not use imported models or a physics engine.
