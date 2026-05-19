# pdf-viewer

A simple web app to display a remote PDF file. Maximum allowed file size is 200 MB.

Uses Mozilla's [PDF.js](https://mozilla.github.io/pdf.js/).

## How to use

When the app is running, submit a valid remote PDF URL via query parameter `url`. For example:

```
/?url=https://upload.wikimedia.org/wikipedia/commons/4/49/A_bibliography_of_scarce_or_out_of_print_North_American_amateur_and_trade_periodicals_devoted_more_or_less_to_ornithology_%28IA_bibliographyofsc00burn%29.pdf
```

Once the PDF loads, it can be scrolled and zoomed using standard keyboard and mouse controls.

## Development setup

```sh
# Install dependencies
npm install

# Run development server
npm run dev

# Build production website
npm run build
```
