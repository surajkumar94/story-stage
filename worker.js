importScripts("parser.js");
self.onmessage = ({data}) => self.postMessage(analyzeTextToStory(data.title, data.text));
