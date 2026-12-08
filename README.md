
# Personal Engineering Portfolio

Personal website of Juan Francisco Sánchez,
Mechatronics Engineering student at ESPOL.

## Website

https://juanfranciscosm.github.io

## Technologies

- HTML5
- CSS3
- JavaScript ES Modules
- JSON
- GitHub Pages
- GitHub REST API

## Project Structure

    index.html
    css/
        styles.css
        editor.css
    js/
        main.js
        editor.js
    data/
        profile.json
    assets/
        images/
    README.md

## Features

- Responsive web design
- English and Spanish support
- Light and dark themes
- Visual content editor
- Project and experience management
- Image management
- GitHub API publishing

## Content Management

Access the visual editor at:

https://juanfranciscosm.github.io/?edit=1

Portfolio content is stored in data/profile.json.

The visual editor can update this file through
the GitHub REST API using an authorized token.

Never store access tokens in the repository.

## Local Development

Run the project with a local HTTP server:

    python -m http.server 8000

Open http://localhost:8000 in your browser.

## Author

Juan Francisco Sánchez
