import baunfire, { registerModules } from './baunfire.js';
import Global from '../site/global.js';
import Header from '../site/header.js';
import Animation from '../site/animation.js';
import Theme from '../site/theme.js';
import Cursor from '../site/cursor.js';
import Reveal from '../site/reveal.js';
import Parallax from '../site/parallax.js';
import Media from '../site/media.js';
import Accordion from '../site/accordion.js';
import HubspotForm from '../site/hubspot-form.js';
import WebflowForm from '../site/webflow-form.js';
import Copy from '../site/copy.js';
import Transitions from '../site/transitions.js';
import { BLOCKS } from '../blocks/index.js';

registerModules([Global, Theme, Animation, Header, Cursor, ...BLOCKS, Accordion, HubspotForm, WebflowForm, Copy, Reveal, Parallax, Media, Transitions]);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => baunfire.ready());
} else {
    baunfire.ready();
}
