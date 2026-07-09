# Schematex for Obsidian

Render [Schematex](https://schematex.org) diagrams in your Obsidian notes with pan, zoom, fullscreen view, and image export.

![Overview](assets/overview.png)

## Features

- **Multiple diagram types**: genogram, circuit, ladder, fishbone, and more
- **Interactive viewport**: Pan and zoom to explore complex diagrams
- **Fullscreen mode**: View diagrams in a dedicated fullscreen window
- **Export**: Save diagrams as SVG or PNG images
- **Theme integration**: Automatically adapts to your Obsidian theme

![Fullscreen view](assets/fullscreen.png)

## Installation

### From Obsidian Community Plugins

1. Open Settings → Community plugins
2. Search for "Schematex"
3. Click Install, then Enable

### Manual Installation

1. Download the latest release from [GitHub releases](https://github.com/maartenpeels/obsidian-schematex/releases)
2. Extract the files to your vault's `.obsidian/plugins/obsidian-schematex/` folder
3. Reload Obsidian
4. Enable the plugin in Settings → Community plugins

## Usage

Create a fenced code block with the `schematex` language identifier:

````markdown
```schematex
genogram {
  person "John" {
    birth 1950
  }
  person "Jane" {
    birth 1952
  }
  marriage "John" "Jane" {
    date 1975
  }
}
```
````

The diagram will render inline in your note. Click the toolbar icons to:

- 🔍 Fit to view
- ↔️ Toggle fullscreen
- 💾 Export as SVG or PNG

## Supported Diagram Types

Schematex supports multiple specialized diagram types:

- **Genogram**: Family relationship diagrams
- **Circuit**: Electrical circuit diagrams
- **Ladder**: PLC ladder logic diagrams
- **Fishbone**: Cause-and-effect diagrams
- **And more**: See [Schematex documentation](https://schematex.org) for the full list

## Settings

Configure the plugin in Settings → Schematex:

- **Default zoom level**: Set initial zoom for new diagrams
- **Theme**: Choose light, dark, or auto (follows Obsidian theme)
- **Export quality**: Adjust PNG export resolution

## Development

```bash
# Install dependencies
npm install

# Start development build with watch mode
npm run dev

# Run tests
npm test

# Type checking
npm run typecheck

# Production build
npm run build
```

## License

AGPL-3.0-only

## Author

[Maarten Peels](https://github.com/maartenpeels)
