import baunfire, { registerModules } from './baunfire.js';
import Global from '../site/global.js';
import Header from '../site/header.js';
import { BLOCKS } from '../blocks/index.js';

registerModules([Global, Header, ...BLOCKS]);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => baunfire.ready());
} else {
    baunfire.ready();
}
