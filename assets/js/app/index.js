import baunfire, { registerModules } from './baunfire.js';
import Global from '../site/global.js';
import Header from '../site/header.js';
import Animation from '../site/animation.js';
import Transitions from '../site/transitions.js';
import { BLOCKS } from '../blocks/index.js';

registerModules([Global, Animation, Header, ...BLOCKS, Transitions]);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => baunfire.ready());
} else {
    baunfire.ready();
}
