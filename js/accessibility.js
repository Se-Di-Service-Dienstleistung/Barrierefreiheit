/**
 * Barrierefreiheit-Widget (Accessibility Tool)
 * 
 * Version: 1.0.0
 * Datum: 28.06.2025
 * 
 * Urheberrecht & Entwicklung:
 * Se-Di | Service Dienstleistung
 * Auwaldstraße 16
 * 96231 Bad Staffelstein
 * Deutschland
 * Telefon: 09573 / 3108532
 * E-Mail: info@se-di.de
 * Webseite: https://www.se-di.de
 * 
 * Dieses Skript erzeugt automatisch ein Icon am unteren Bildschirmrand.
 * Wenn man es in eine beliebige Webseite einbindet, erscheint der Button.
 * Eine Haftung für die rechtliche Korrektheit der Barrierefreiheit 
 * der Ziel-Webseite wird ausgeschlossen.
 * 
 * LIZENZ:
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 * 
 * LIZENZBEDINGUNGEN (Zusatz):
 * In der kostenlosen Version dieses Plugins ist das Entfernen oder 
 * Ausblenden der Urheberrechts-Links zu se-di.de ausdrücklich untersagt.
 */

(function () {
    // Verhindern, dass das Skript mehrfach ausgeführt wird
    if (document.getElementById('a11y-widget-container')) return;

    // Prüfen, ob der Nutzer das Tool dauerhaft deaktiviert hat
    if (localStorage.getItem('a11y-tool-disabled') === 'true') {
        return; // Skript wird beendet und das Tool nicht geladen
    }

    // Erstelle den Haupt-Container
    const container = document.createElement('aside');
    container.id = 'a11y-widget-container';

    // Finde das eigene Script-Tag, um Parameter auszulesen
    const currentScript = document.currentScript || document.querySelector('script[src*="accessibility.js"]');

    // Konfiguration auslesen (mit Standardwerten)
    const position = currentScript && currentScript.getAttribute('data-position') === 'left' ? 'left' : 'right';
    const bottomOffset = currentScript && currentScript.getAttribute('data-bottom') ? currentScript.getAttribute('data-bottom') : '200px';
    const positionCSS = position === 'left' ? 'left: 30px;' : 'right: 30px;';

    // Berechne ab welcher Bildschirmhöhe das Menü oben anstoßen würde (~750px maximale Menühöhe inkl. Footer + 80px Puffer)
    const bottomValue = parseInt(bottomOffset) || 200;
    const menuBreakpoint = bottomValue + 80 + 750;

    // SVG für das universelle Barrierefreiheits-Icon (Angepasste Silhouette: längere Arme/Beine, etwas schlanker)
    const a11yIconSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <!-- Kopf -->
            <circle cx="50" cy="15" r="12" fill="white" />
            <!-- Körper (solide, weiche Silhouette) -->
            <path d="M 42 34 L 58 34 L 90 38 L 90 42 L 64 48 L 70 92 L 64 92 L 50 62 L 36 92 L 30 92 L 36 48 L 10 42 L 10 38 Z" fill="white" stroke="white" stroke-width="6" stroke-linejoin="round" />
        </svg>
    `;

    // CSS Styling direkt injizieren, damit keine externe CSS-Datei nötig ist
    const style = document.createElement('style');
    style.innerHTML = `
        #a11y-widget-container, #a11y-widget-container * {
            font-family: Arial, Helvetica, sans-serif !important;
        }
        #a11y-widget-container {
            position: fixed;
            bottom: ${bottomOffset};
            ${positionCSS}
            z-index: 2147483647; /* Maximaler z-index, damit es immer ganz oben ist */
            text-align: center; /* Erzwingt zentrierten Text für alle Elemente im Widget */
        }
        #a11y-toggle-btn {
            background-color: #007bff; /* Klassisches Blau */
            border: 3px solid white; /* Weißer Rand wie im Screenshot */
            border-radius: 50%;
            width: 65px;
            height: 65px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3); /* Schöner Schatten */
            transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
            outline: none;
            padding: 0;
        }
        #a11y-toggle-btn:hover {
            transform: scale(1.1);
            background-color: #0056b3;
            box-shadow: 0 6px 16px rgba(0,0,0,0.4);
        }
        #a11y-toggle-btn:focus {
            box-shadow: 0 0 0 4px rgba(0, 123, 255, 0.5); /* Fokus-Indikator für Tastaturnutzung */
        }
        #a11y-toggle-btn svg {
            width: 36px;
            height: 36px;
        }
        /* Overlay Menu CSS */
        #a11y-menu {
            position: fixed;
            bottom: calc(${bottomOffset} + 80px);
            ${positionCSS}
            width: 320px;
            background: #fff;
            border-radius: 4px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            z-index: 2147483646; /* Unter dem Button */
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            transform: translateY(20px);
            opacity: 0;
            pointer-events: none;
            transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease;
            border: 1px solid #ddd;
            
            /* Verhindert strikt, dass das Menü im Normalzustand oben aus dem Bildschirm ragt */
            max-height: calc(100vh - ${bottomOffset} - 100px); 
        }
        
        /* Wenn der Bildschirm zu klein wird, docken wir das Menü oben an (Sticky Top) */
        @media (max-height: ${menuBreakpoint}px) {
            #a11y-menu {
                bottom: auto !important;
                top: 20px !important;
                /* Nun hat es den ganzen Bildschirm Platz */
                max-height: calc(100vh - 40px) !important;
            }
        }
        #a11y-menu.a11y-open {
            transform: translateY(0);
            opacity: 1;
            pointer-events: auto;
        }
        #a11y-menu-header {
            background: #1877b6;
            color: white;
            padding: 18px 20px;
            position: relative;
        }
        #a11y-menu-header h2 {
            margin: 0;
            font-size: 22px;
            font-weight: 400;
            line-height: 1.3;
            color: white !important;
        }
        #a11y-close-btn {
            position: absolute;
            top: 15px;
            right: 15px;
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            line-height: 1;
            padding: 0;
        }
        #a11y-menu-body {
            flex-grow: 1;
            overflow-y: auto;
            min-height: 0; /* WICHTIG: Erlaubt das korrekte Scrollen innerhalb des Flex-Containers */
            background: #fff;
            padding: 0;
            margin: 0;
        }
        .a11y-feature {
            display: flex;
            align-items: center;
            padding: 12px 20px;
            border-bottom: 1px solid #eee;
        }
        .a11y-feature:last-child {
            border-bottom: none;
        }
        .a11y-icon {
            width: 22px;
            height: 22px;
            margin-right: 12px;
            fill: #444;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .a11y-icon svg {
            width: 100%;
            height: 100%;
        }
        .a11y-label {
            flex-grow: 1;
            font-size: 14px;
            color: #333;
        }
        /* Toggle Switch */
        .a11y-switch {
            position: relative;
            display: inline-block;
            width: 44px;
            height: 24px;
            flex-shrink: 0;
        }
        .a11y-switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }
        .a11y-slider {
            position: absolute;
            cursor: pointer;
            top: 0; left: 0; right: 0; bottom: 0;
            background-color: #ccc;
            transition: .3s;
            border-radius: 24px;
        }
        .a11y-slider:before {
            position: absolute;
            content: "";
            height: 18px;
            width: 18px;
            left: 3px;
            bottom: 3px;
            background-color: white;
            transition: .3s;
            border-radius: 50%;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        .a11y-switch input:checked + .a11y-slider {
            background-color: #1877b6;
        }
        .a11y-switch input:checked + .a11y-slider:before {
            transform: translateX(20px);
        }
        /* Fokus-Indikator für Toggle-Switches */
        .a11y-switch input:focus + .a11y-slider {
            box-shadow: 0 0 0 2px white, 0 0 0 4px #1877b6;
        }
        /* Range Slider */
        .a11y-feature-column {
            flex-direction: column;
            align-items: flex-start;
            padding: 15px 20px;
        }
        .a11y-range-container {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-top: 15px;
        }
        .a11y-range-input {
            -webkit-appearance: none;
            flex-grow: 1;
            margin: 0 15px;
            background: transparent;
        }
        .a11y-range-input::-webkit-slider-thumb {
            -webkit-appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #1877b6;
            cursor: pointer;
            margin-top: -8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        .a11y-range-input::-webkit-slider-runnable-track {
            width: 100%;
            height: 4px;
            cursor: pointer;
            background: #ccc;
            border-radius: 2px;
        }
        .a11y-range-input::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #1877b6;
            cursor: pointer;
            border: none;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
        .a11y-range-input::-moz-range-track {
            width: 100%;
            height: 4px;
            cursor: pointer;
            background: #ccc;
            border-radius: 2px;
        }
        /* Footer Links */
        .a11y-link-feature {
            display: block;
            padding: 15px 20px;
        }
        .a11y-link-feature a {
            text-decoration: none;
            color: #333;
            font-size: 14px;
        }
        .a11y-link-feature a:hover {
            text-decoration: underline;
        }
        #a11y-powered {
            background-color: #f1f1f1;
            text-align: center;
            padding: 10px;
            font-size: 12px;
            color: #555;
            border-top: 1px solid #ddd;
        }
        /* Auf mobilen Geräten ausblenden */
        @media (max-width: 768px) {
            #a11y-widget-container {
                display: none !important;
            }
        }
        /* Globale Barrierefreiheits-Klassen */
        body.a11y-disable-animations *, body.a11y-disable-animations *::before, body.a11y-disable-animations *::after {
            animation: none !important;
            transition: none !important;
        }
        body.a11y-readable-font * {
            font-family: Arial, Helvetica, sans-serif !important;
        }
        body.a11y-large-cursor, body.a11y-large-cursor *:not(#a11y-widget-container):not(#a11y-widget-container *) {
            cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"><path d="M4 0l16 12-7 2 4 7-3 2-4-7-3 5z" fill="white" stroke="black" stroke-width="1.5"/></svg>'), auto !important;
        }
        body.a11y-dyslexia-mode *:not(#a11y-widget-container):not(#a11y-widget-container *) {
            line-height: 1.5 !important;
            letter-spacing: 0.12em !important;
            word-spacing: 0.16em !important;
        }
        body.a11y-highlight-headings h1:not(#a11y-widget-container h1),
        body.a11y-highlight-headings h2:not(#a11y-widget-container h2),
        body.a11y-highlight-headings h3:not(#a11y-widget-container h3),
        body.a11y-highlight-headings h4:not(#a11y-widget-container h4),
        body.a11y-highlight-headings h5:not(#a11y-widget-container h5),
        body.a11y-highlight-headings h6:not(#a11y-widget-container h6) {
            background-color: #ffff00 !important;
            color: #000 !important;
            outline: 3px solid #ffff00 !important;
            box-shadow: 0 0 0 3px #ffff00 !important;
        }
        body.a11y-highlight-links a:not(#a11y-widget-container a),
        body.a11y-highlight-links button:not(#a11y-widget-container button) {
            background-color: #ffff00 !important;
            color: #000 !important;
            outline: 3px solid #ffff00 !important;
            box-shadow: 0 0 0 3px #ffff00 !important;
            text-decoration: underline !important;
        }
        /* Kontrast-Korrektur: Verhindert, dass das Neongelb im Kontrast-Modus dunkelblau wird */
        body.a11y-high-contrast.a11y-highlight-headings h1:not(#a11y-widget-container h1),
        body.a11y-high-contrast.a11y-highlight-headings h2:not(#a11y-widget-container h2),
        body.a11y-high-contrast.a11y-highlight-headings h3:not(#a11y-widget-container h3),
        body.a11y-high-contrast.a11y-highlight-headings h4:not(#a11y-widget-container h4),
        body.a11y-high-contrast.a11y-highlight-headings h5:not(#a11y-widget-container h5),
        body.a11y-high-contrast.a11y-highlight-headings h6:not(#a11y-widget-container h6),
        body.a11y-high-contrast.a11y-highlight-links a:not(#a11y-widget-container a),
        body.a11y-high-contrast.a11y-highlight-links button:not(#a11y-widget-container button) {
            filter: invert(1) hue-rotate(180deg) !important;
        }
        .a11y-contrast-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            z-index: 2147483645; /* Knapp unter dem Widget */
            backdrop-filter: invert(1) hue-rotate(180deg);
            -webkit-backdrop-filter: invert(1) hue-rotate(180deg);
            pointer-events: none;
            display: none;
        }
        body.a11y-high-contrast .a11y-contrast-overlay {
            display: block;
        }
        /* Fallback: Weißer Hintergrund, falls die Seite keinen expliziten hat */
        body.a11y-high-contrast {
            background-color: #fff;
        }
        /* Modal für Erklärung */
        .a11y-modal {
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            z-index: 2147483648; /* Höher als das Widget */
            justify-content: center;
            align-items: center;
        }
        .a11y-modal.a11y-open {
            display: flex;
        }
        .a11y-modal-content {
            background: white;
            padding: 30px;
            border-radius: 12px;
            max-width: 700px;
            width: 90%;
            max-height: 85vh;
            overflow-y: auto;
            position: relative;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            font-family: Arial, Helvetica, sans-serif !important;
            color: #333;
            text-align: center;
            line-height: 1.5;
        }
        .a11y-modal-content ul, .a11y-modal-content ol {
            list-style-position: inside;
            padding: 0;
        }
        .a11y-modal-close {
            position: absolute;
            top: 15px;
            right: 20px;
            font-size: 32px;
            font-weight: bold;
            cursor: pointer;
            color: #777;
            line-height: 1;
            transition: color 0.2s;
        }
        .a11y-modal-close:hover {
            color: #000;
        }
        .a11y-modal-body h2 { margin-top: 0; font-size: 24px; color: #1877b6; margin-bottom: 20px; }
        .a11y-modal-body h3 { font-size: 18px; margin-top: 25px; margin-bottom: 10px; color: #222;}
        .a11y-modal-body p, .a11y-modal-body ul, .a11y-modal-body li { margin-bottom: 15px; font-size: 15px; color: #444;}
        .a11y-modal-body ul { padding-left: 20px; }
        
        /* Modal Schließen-Button als echter Button */
        button.a11y-modal-close {
            position: absolute;
            top: 15px;
            right: 20px;
            font-size: 32px;
            font-weight: bold;
            cursor: pointer;
            color: #777;
            line-height: 1;
            transition: color 0.2s;
            background: none;
            border: none;
            padding: 5px;
        }
        button.a11y-modal-close:hover, button.a11y-modal-close:focus {
            color: #000;
            outline: 2px solid #1877b6;
        }
    `;
    document.head.appendChild(style);

    // Button erstellen
    const button = document.createElement('button');
    button.id = 'a11y-toggle-btn';
    button.setAttribute('aria-label', 'Barrierefreiheit-Menü öffnen');
    button.setAttribute('title', 'Barrierefreiheit');
    button.innerHTML = a11yIconSvg;

    // Menü erstellen
    const features = [
        { id: 'animations', label: 'Animationen deaktivieren', icon: '<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5 1.5 0 2.92-.35 4.21-.96l-1.63-1.63C13.75 16.97 12.9 17 12 17c-3.87 0-7.23-2.11-8.8-5.5 1.07-2.3 3.12-4.14 5.6-4.94l-1.62-1.62C5.35 5.56 3.51 6.83 2.14 8.5 3.8 5.76 7.53 3.5 12 3.5c1.47 0 2.87.32 4.14.88l-1.74 1.74C13.62 4.7 12.83 4.5 12 4.5zM12 9c-1.66 0-3 1.34-3 3 0 .42.09.81.24 1.17l4.59-4.59C13.47 8.73 12.76 8.5 12 8.5zm2.83 6.67L19.41 19.8c.2-.2.39-.41.58-.63-1.68-2.61-4.83-4.5-8.49-4.8l2.5-2.5c.34 0 .66.07.97.2.98.41 1.76 1.2 2.17 2.18.13.31.2.63.2.98 0 1.15-.65 2.15-1.62 2.63zM21.19 21.19L2.81 2.81 1.39 4.22l4.89 4.89c-.6.7-1.12 1.48-1.54 2.33C6.46 15.82 9.49 18.5 13.32 18.5c1.17 0 2.29-.24 3.33-.67l3.13 3.13 1.41-1.42z"/>' },
        { id: 'contrast', label: 'Kontrast', icon: '<path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>' },
        { id: 'text-size', type: 'slider', label: 'Textgröße anpassen', icon: '<path d="M5 9v3h5v9h3v-9h5V9H5zm14 4h-2v2h2v-2zm0 3h-2v2h2v-2zm0 3h-2v2h2v-2zM14 4h8v3h-3v14h-2V7h-3V4z"/>' },
        { id: 'readable-font', label: 'Lesbare Schriftart', icon: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3.5 15h-2l-1-2.6H11.5L10.5 18h-2l4.5-12h2l4.5 12zM12 7.8L10 13h4l-2-5.2z"/>' },
        { id: 'dyslexia', label: 'Dyslexie-Modus', icon: '<path d="M3 4h18v2H3zm0 7h12v2H3zm0 7h18v2H3z"/>' },
        { id: 'cursor', label: 'Großer Mauszeiger', icon: '<path d="M13.64 21.97c-.38.38-.89.53-1.4.43-.51-.1-.95-.45-1.16-.93l-2.02-4.71-4.06 4.06c-.46.46-1.16.54-1.72.2-.55-.33-.88-.93-.88-1.57V3c0-.65.33-1.25.88-1.58.55-.33 1.25-.26 1.72.2l15.11 15.11c.46.46.53 1.16.2 1.71-.33.55-.93.88-1.57.88h-4.8l2.02 4.71c.21.48.16 1.03-.13 1.48s-.76.74-1.29.83c-.09.02-.19.03-.28.03-.38 0-.75-.15-1.02-.42z"/>' },
        { id: 'headings', label: 'Überschriften', icon: '<path d="M5 4v3h5.5v12h3V7H19V4z"/>' },
        { id: 'links', label: 'Links und Schaltflächen hervorheben', icon: '<path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>' }
    ];

    let featuresHtml = '<ul style="list-style: none; padding: 0; margin: 0;">';
    features.forEach(f => {
        if (f.type === 'slider') {
            featuresHtml += `
                <li class="a11y-feature a11y-feature-column">
                    <div style="display: flex; align-items: center; width: 100%;">
                        <span class="a11y-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${f.icon}</svg></span>
                        <span class="a11y-label">${f.label}</span>
                    </div>
                    <div class="a11y-range-container">
                        <span id="a11y-text-minus" style="font-size: 14px; font-weight: bold; width: 25px; text-align: center; cursor: pointer; user-select: none;">A-</span>
                        <input type="range" class="a11y-range-input" id="a11y-slider-${f.id}" min="-3" max="3" step="1" value="0" aria-label="${f.label}">
                        <span id="a11y-text-plus" style="font-size: 18px; font-weight: bold; width: 25px; text-align: center; cursor: pointer; user-select: none;">A+</span>
                    </div>
                </li>
            `;
        } else {
            featuresHtml += `
                <li class="a11y-feature">
                    <span class="a11y-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${f.icon}</svg></span>
                    <span class="a11y-label">${f.label}</span>
                    <label class="a11y-switch"><input type="checkbox" id="a11y-toggle-${f.id}"><span class="a11y-slider"></span></label>
                </li>
            `;
        }
    });
    featuresHtml += '</ul>';

    const menu = document.createElement('div');
    menu.id = 'a11y-menu';
    menu.innerHTML = `
        <div id="a11y-menu-header">
            <h2>Toolbar zur<br>Barrierefreiheit</h2>
            <button id="a11y-close-btn" aria-label="Schließen">&times;</button>
        </div>
        <div id="a11y-menu-body">
            ${featuresHtml}
        </div>
        <div id="a11y-menu-footer" style="background: #fff; padding-top: 5px; border-top: 1px solid #ccc;">
            <div class="a11y-link-feature" style="padding: 10px 20px;">
                <a href="#" id="a11y-open-statement">Erklärung zur Barrierefreiheit</a>
            </div>
            <div class="a11y-link-feature" style="border-top: 1px solid #eee; padding: 10px 20px;">
                <a href="#" id="a11y-disable-tool" style="color: #d9534f; font-size: 11px; display: inline-block;">Tool dauerhaft ausblenden</a>
            </div>
        </div>
        <div id="a11y-powered">
            Powered by <a href="https://www.se-di.de" target="_blank" rel="noopener" style="color: #555; text-decoration: none; font-weight: bold;">Se-Di</a>
        </div>
    `;

    // Klick-Event Menü öffnen/schließen
    const toggleMenu = () => {
        menu.classList.toggle('a11y-open');
    };

    button.addEventListener('click', toggleMenu);
    menu.querySelector('#a11y-close-btn').addEventListener('click', toggleMenu);

    // Menü schließen, wenn man außerhalb klickt
    document.addEventListener('click', (event) => {
        if (menu.classList.contains('a11y-open') && !container.contains(event.target)) {
            menu.classList.remove('a11y-open');
        }
    });

    // Funktion: Animationen deaktivieren
    const toggleAnimationsBtn = menu.querySelector('#a11y-toggle-animations');
    if (toggleAnimationsBtn) {
        toggleAnimationsBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-disable-animations');
            } else {
                document.body.classList.remove('a11y-disable-animations');
            }
        });
    }

    // Funktion: Kontrast
    const toggleContrastBtn = menu.querySelector('#a11y-toggle-contrast');
    if (toggleContrastBtn) {
        toggleContrastBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-high-contrast');
            } else {
                document.body.classList.remove('a11y-high-contrast');
            }
        });
    }

    // Funktion: Textgröße anpassen (Slider)
    const textSizeSlider = menu.querySelector('#a11y-slider-text-size');
    const textMinus = menu.querySelector('#a11y-text-minus');
    const textPlus = menu.querySelector('#a11y-text-plus');

    if (textSizeSlider) {
        textSizeSlider.addEventListener('input', (e) => {
            const step = parseInt(e.target.value, 10);
            const zoomLevel = 1 + (step * 0.1);
            document.body.style.zoom = zoomLevel;

            // Inverser Zoom für das Widget, damit es seine Originalgröße behält
            container.style.zoom = 1 / zoomLevel;

            // Inverser Zoom für das Modal, damit es sich nicht mit der Webseite vergrößert
            const modalEl = document.getElementById('a11y-statement-modal');
            if (modalEl) {
                modalEl.style.zoom = 1 / zoomLevel;
            }
        });

        // Klick auf A- und A+
        if (textMinus && textPlus) {
            textMinus.addEventListener('click', () => {
                let val = parseInt(textSizeSlider.value, 10);
                if (val > parseInt(textSizeSlider.min, 10)) {
                    textSizeSlider.value = val - 1;
                    textSizeSlider.dispatchEvent(new Event('input')); // Löst die Zoom-Logik aus
                }
            });
            textPlus.addEventListener('click', () => {
                let val = parseInt(textSizeSlider.value, 10);
                if (val < parseInt(textSizeSlider.max, 10)) {
                    textSizeSlider.value = val + 1;
                    textSizeSlider.dispatchEvent(new Event('input'));
                }
            });
        }
    }

    // Funktion: Lesbare Schriftart
    const toggleReadableFontBtn = menu.querySelector('#a11y-toggle-readable-font');
    if (toggleReadableFontBtn) {
        toggleReadableFontBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-readable-font');
            } else {
                document.body.classList.remove('a11y-readable-font');
            }
        });
    }

    // Funktion: Überschriften hervorheben
    const toggleHeadingsBtn = menu.querySelector('#a11y-toggle-headings');
    if (toggleHeadingsBtn) {
        toggleHeadingsBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-highlight-headings');
            } else {
                document.body.classList.remove('a11y-highlight-headings');
            }
        });
    }

    // Funktion: Links hervorheben
    const toggleLinksBtn = menu.querySelector('#a11y-toggle-links');
    if (toggleLinksBtn) {
        toggleLinksBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-highlight-links');
            } else {
                document.body.classList.remove('a11y-highlight-links');
            }
        });
    }
    // Funktion: Dyslexie-Modus
    const toggleDyslexiaBtn = menu.querySelector('#a11y-toggle-dyslexia');
    if (toggleDyslexiaBtn) {
        toggleDyslexiaBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-dyslexia-mode');
            } else {
                document.body.classList.remove('a11y-dyslexia-mode');
            }
        });
    }

    // Funktion: Großer Mauszeiger
    const toggleCursorBtn = menu.querySelector('#a11y-toggle-cursor');
    if (toggleCursorBtn) {
        toggleCursorBtn.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('a11y-large-cursor');
            } else {
                document.body.classList.remove('a11y-large-cursor');
            }
        });
    }

    // State Persistence (Speichern der Einstellungen)
    const saveSettings = () => {
        const settings = {
            animations: menu.querySelector('#a11y-toggle-animations')?.checked || false,
            contrast: menu.querySelector('#a11y-toggle-contrast')?.checked || false,
            readableFont: menu.querySelector('#a11y-toggle-readable-font')?.checked || false,
            dyslexia: menu.querySelector('#a11y-toggle-dyslexia')?.checked || false,
            cursor: menu.querySelector('#a11y-toggle-cursor')?.checked || false,
            headings: menu.querySelector('#a11y-toggle-headings')?.checked || false,
            links: menu.querySelector('#a11y-toggle-links')?.checked || false,
            textSize: menu.querySelector('#a11y-slider-text-size')?.value || 0
        };
        localStorage.setItem('a11y-settings', JSON.stringify(settings));
    };

    menu.addEventListener('change', (e) => {
        if (e.target.tagName.toLowerCase() === 'input') saveSettings();
    });
    menu.addEventListener('input', (e) => {
        if (e.target.tagName.toLowerCase() === 'input') saveSettings();
    });

    // Laden der Einstellungen
    const loadSettings = () => {
        const saved = localStorage.getItem('a11y-settings');
        if (saved) {
            try {
                const settings = JSON.parse(saved);
                const applyToggle = (id, checked) => {
                    const el = menu.querySelector('#a11y-toggle-' + id);
                    if (el && checked) {
                        el.checked = true;
                        el.dispatchEvent(new Event('change'));
                    }
                };
                applyToggle('animations', settings.animations);
                applyToggle('contrast', settings.contrast);
                applyToggle('readable-font', settings.readableFont);
                applyToggle('dyslexia', settings.dyslexia);
                applyToggle('cursor', settings.cursor);
                applyToggle('headings', settings.headings);
                applyToggle('links', settings.links);

                const slider = menu.querySelector('#a11y-slider-text-size');
                if (slider && settings.textSize != 0) {
                    slider.value = settings.textSize;
                    slider.dispatchEvent(new Event('input'));
                }
            } catch (e) {
                console.error('Fehler beim Laden der Barrierefreiheits-Einstellungen', e);
            }
        }
    };
    
    // Einstellungen direkt anwenden
    loadSettings();

    // Kontrast-Overlay in den DOM einfügen
    const contrastOverlay = document.createElement('div');
    contrastOverlay.className = 'a11y-contrast-overlay';
    document.body.appendChild(contrastOverlay);

    // In den DOM einfügen
    container.appendChild(menu);
    container.appendChild(button);
    document.body.appendChild(container);

    // Modal für Erklärung zur Barrierefreiheit
    const modal = document.createElement('div');
    modal.id = 'a11y-statement-modal';
    modal.className = 'a11y-modal';
    modal.innerHTML = `
        <div class="a11y-modal-content">
            <button id="a11y-modal-close" class="a11y-modal-close" aria-label="Schließen">&times;</button>
            <div class="a11y-modal-body">
                <h2>Erklärung zur Barrierefreiheit</h2>
                <p>Wir, die Se-Di | Service Dienstleistung, als Webseiten-Supporter und Entwickler dieses Plugins, setzen uns intensiv dafür ein, unsere digitalen Angebote in Einklang mit den geltenden Vorschriften zur Barrierefreiheit zu gestalten.</p>
                <p>Diese Erklärung orientiert sich an den Anforderungen der Richtlinie (EU) 2016/2102 sowie den nationalen Umsetzungen im deutschsprachigen Raum:</p>
                <p><strong>Deutschland:</strong> Behindertengleichstellungsgesetz (BGG) und Barrierefreie-Informationstechnik-Verordnung (BITV 2.0).</p>
                <p><strong>Österreich:</strong> Web-Zugänglichkeits-Gesetz (WZG).</p>
                <p><strong>Schweiz:</strong> Behindertengleichstellungsgesetz (BehiG) und die Standards von eCH-0059.</p>
                
                <h3>Geltungsbereich</h3>
                <p>Diese Erklärung zur Barrierefreiheit gilt für die Website unter der Domain: <strong>${window.location.hostname}</strong>.</p>
                
                <h3>Software-Version und Verantwortlichkeit</h3>
                <p>Dieses Plugin wird als kostenlose Erweiterung zur Verfügung gestellt.</p>
                <p>Aktuelle Version: 1.0.0<br>Stand der Software: 28.06.2025</p>
                <p><strong>Haftungsausschluss & Betreiberpflicht:</strong> Die Firma Se-Di | Service Dienstleistung übernimmt keinerlei Haftung für die rechtliche Korrektheit der Barrierefreiheit auf der End-Webseite des Nutzers. Da es sich um ein kostenloses Plugin handelt, liegt die alleinige Verantwortung für die Installation, die korrekte Konfiguration sowie die Aktualität der eingesetzten Version beim Betreiber der jeweiligen Website.</p>
                
                <h3>Feedback und Kontaktangaben</h3>
                <p>Sind Ihnen Mängel beim barrierefreien Zugang zu Inhalten aufgefallen? Haben Sie Anmerkungen oder Fragen? Wir freuen uns über Ihr Feedback.</p>
                <p><strong>Se-Di | Service Dienstleistung</strong><br>Auwaldstraße 16<br>96231 Bad Staffelstein<br>Deutschland</p>
                <p>Telefon: 09573 / 3108532<br>E-Mail: <a href="mailto:info@se-di.de">info@se-di.de</a></p>
                <p>Webseite:<a href="https://www.se-di.de">https://www.se-di.de</a></p>
                
                <h3>Stand der Vereinbarkeit</h3>
                <p>Diese Website ist nach unserer Selbsteinschätzung weitestgehend mit den oben genannten Vorschriften zur Barrierefreiheit vereinbar. Da die Barrierefreiheit einer Website von vielen Faktoren (Inhalten, Design, Drittanbieter-Scripts) abhängt, kann das Plugin lediglich unterstützend wirken.</p>
                
                <h3>Maßnahmen zur Barrierefreiheit (Accessibility-Widget)</h3>
                <p>Zur Unterstützung der Barrierefreiheit haben wir ein spezielles Widget integriert, das folgende individuelle Anpassungen ermöglicht:</p>
                <ul>
                    <li><strong>Animationen deaktivieren:</strong> Reduziert Reizüberflutung.</li>
                    <li><strong>Kontrast & Farben:</strong> Anpassung der Darstellung für Sehbehinderte.</li>
                    <li><strong>Textskalierung:</strong> Stufenlose Anpassung der Schriftgröße.</li>
                    <li><strong>Lesbare Schriftart:</strong> Wechsel auf serifenlose, kontraststarke Fonts.</li>
                    <li><strong>Dyslexie-Modus:</strong> Erleichtert das Lesen bei Lese-Rechtschreib-Schwäche durch vergrößerte Textabstände.</li>
                    <li><strong>Großer Mauszeiger:</strong> Verbesserte Navigation durch einen kontrastreichen, stark vergrößerten Cursor.</li>
                    <li><strong>Hervorhebungen:</strong> Optische Markierung von Links, Buttons und Überschriften.</li>
                </ul>
                
                <h3>Durchsetzungsverfahren</h3>
                <p>Sollten Sie der Ansicht sein, dass Ihre Beschwerden nicht angemessen bearbeitet wurden, können Sie sich an die für Ihren Standort zuständige Beschwerde- oder Schlichtungsstelle für barrierefreie Informationstechnik wenden.</p>
                <p><strong>Für Nutzer in Bayern (Sitz des Entwicklers):</strong><br>Landesamt für Digitalisierung, Breitband und Vermessung<br>IT-Dienstleistungszentrum des Freistaats Bayern<br>St.-Martin-Straße 47, 81541 München<br>E-Mail: <a href="mailto:bitv@bayern.de">bitv@bayern.de</a></p>
                
                <h3>Erstellung dieser Erklärung zur Barrierefreiheit</h3>
                <p>Diese Erklärung wurde am 28.06.2025 erstellt und zuletzt am 05.05.2026 überprüft.</p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Modal-Logik (Öffnen, Schließen)
    const statementLink = menu.querySelector('#a11y-open-statement');
    if (statementLink) {
        statementLink.addEventListener('click', (e) => {
            e.preventDefault();
            menu.classList.remove('a11y-open'); // Menü minimieren
            modal.classList.add('a11y-open'); // Modal zentriert öffnen
            
            // Fokus auf den Schließen-Button setzen
            setTimeout(() => {
                const closeBtn = modal.querySelector('#a11y-modal-close');
                if (closeBtn) closeBtn.focus();
            }, 100);
        });
    }

    modal.querySelector('#a11y-modal-close').addEventListener('click', () => {
        modal.classList.remove('a11y-open');
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('a11y-open');
        }
    });

    // Tool dauerhaft deaktivieren
    const disableLink = menu.querySelector('#a11y-disable-tool');
    if (disableLink) {
        disableLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.setItem('a11y-tool-disabled', 'true');
            container.style.display = 'none'; // Tool sofort verschwinden lassen
        });
    }

    console.log("Barrierefreiheit-Widget erfolgreich geladen.");
})();
