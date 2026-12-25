// The first page is written into the HTML, so that it can be read before the app starts. Then the app draws the same page itself.
export const dropPublicDirectory = () => document.getElementById('public-maths-resources')?.remove();
