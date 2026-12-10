# Neon Highway

A small browser-based 3D arcade driving prototype built with Three.js and Vite.

## Run locally on Windows

For a fresh clone, install [Node.js LTS](https://nodejs.org/) and open
PowerShell in the project folder:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

The original local workspace also has a portable Node.js LTS runtime in
`tools/node`. It does not change the system-wide Node.js installation, but this
machine-specific folder is ignored by Git and is not included in this repository.
To use that local runtime in the original workspace instead, add it to `PATH`:

```powershell
$env:Path = (Resolve-Path .\tools\node).Path + ';' + $env:Path
.\tools\node\npm.cmd install
.\tools\node\npm.cmd run dev
```

With the same PowerShell window open, run `npm run build` to create a production
build, or `npm run preview` to preview it.

## Controls

- **← / →** or **A / D**: steer
- **Space**: pause or resume
- **Enter** or **Start Engine**: start the drive

The car accelerates automatically. The road and city buildings are made from
basic geometry; this prototype does not use imported models or a physics engine.
