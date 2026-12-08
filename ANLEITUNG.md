# Planer kostenlos veröffentlichen (GitHub Pages)

Du brauchst nur einen Browser und eine E-Mail-Adresse. Zahlungsdaten sind nicht nötig.
Am einfachsten geht es am Laptop oder PC. Knöpfe bei GitHub sind englisch und können leicht abweichen.

**Gut zu wissen:** Mit dem kostenlosen Konto muss das Projekt (Repository) öffentlich sein.
Jeder kann dann den Programmcode sehen. Deine Aufgaben sind **nicht** dabei: Sie bleiben auf deinem Gerät.

## 1. ZIP entpacken
Entpacke `planer.zip`. Du erhältst einen Ordner `planer`.

## 2. GitHub-Konto anlegen
Öffne https://github.com, klicke auf **Sign up**, folge den Schritten und wähle den Tarif **Free**.
Dein Benutzername wird Teil der Internetadresse.

## 3. Repository erstellen
1. Oben rechts auf **+** und dann **New repository**.
2. Bei *Repository name* `planer` eintragen.
3. **Public** auswählen.
4. **Create repository** klicken.

## 4. Dateien hochladen
1. Auf der neuen Seite den Link **uploading an existing file** anklicken.
2. Öffne den Ordner `planer`, markiere **seinen gesamten Inhalt** (Strg+A bzw. Cmd+A)
   und ziehe alles in das Browserfenster. Nicht den Ordner selbst ziehen.
3. Warte, bis alle Dateien aufgelistet sind (auch `fonts/...` und `icons/...`).
4. Unten auf **Commit changes** klicken.

Kontrolle: `index.html` muss direkt auf der Startseite des Repositorys stehen.

## 5. Pages einschalten
1. Im Repository auf **Settings**, links auf **Pages**.
2. Unter *Source*: **Deploy from a branch**.
3. Unter *Branch*: **main** und **/ (root)** wählen, dann **Save**.
4. Ein paar Minuten warten und die Seite neu laden. Oben erscheint deine Adresse:
   `https://DEIN-NAME.github.io/planer/`

## 6. Auf dem Handy installieren
- **iPhone/iPad (Safari):** Adresse öffnen → Teilen-Symbol → **Zum Home-Bildschirm**.
- **Android (Chrome):** Adresse öffnen → Menü ⋮ → **App installieren** oder **Zum Startbildschirm hinzufügen**.

Nutze danach immer das Symbol auf dem Startbildschirm. Nach dem ersten Öffnen funktioniert die App auch offline.
Trage Aufgaben erst **nach** der Installation ein: Auf dem iPhone haben Safari und die installierte App getrennte Speicher.

## 7. Daten sichern
Es gibt keinen Abgleich zwischen Geräten. Speichere regelmäßig unter **Einstellungen → Sicherung speichern**.
Wer Browserdaten löscht oder die App entfernt, kann seine Aufgaben verlieren.
Auf einem anderen Gerät lädst du die Datei mit **Sicherung laden** (ersetzt die dortigen Aufgaben).

## App später aktualisieren
Im Repository **Add file → Upload files**, geänderte Dateien hineinziehen, **Commit changes**.
Deine Aufgaben bleiben dabei erhalten. Behalte den Repository-Namen und deinen Benutzernamen bei.

## Wenn etwas nicht klappt
- **404-Seite:** Noch etwas warten. Liegt `index.html` wirklich ganz oben im Repository?
- **Seite ohne Gestaltung oder Schrift:** Wurden die Ordner `fonts` und `icons` mit hochgeladen?
- **Alte Version sichtbar:** App schließen und neu öffnen, eventuell zweimal.

## Lizenzen
Schriften: Crimson Text und Source Sans 3, SIL Open Font License 1.1 (Texte im Ordner `fonts`).
Symbole und Zeichnungen wurden für diese App selbst erstellt. Es werden keine Bibliotheken oder externen Dienste verwendet.
