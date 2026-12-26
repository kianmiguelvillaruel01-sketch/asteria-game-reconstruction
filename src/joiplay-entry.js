// Entry for the JoiPlay pack: no React and no ES modules, so it runs from file:// on any WebView.
import './styles/font.generated.css';
import './styles/game.css';
import './styles/title.css';
import './styles/computer.css';
import './styles/beyond.css';
import './uncounted/uncounted.css';
import { start } from './launcher.js';

start(document.getElementById('root'));
